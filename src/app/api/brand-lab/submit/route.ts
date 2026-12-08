import { NextResponse } from "next/server";
import {
  BRAND_LAB_BUCKET,
  MAX_FILES,
  escapeHtml,
  hashToken,
  labDb,
  newToken,
  sendLabMail,
  validImage,
  validInvitation,
  validateAnswers,
  verifyUploadTicket,
} from "@/lib/brand-lab-server";

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 100_000)
    return NextResponse.json({ error: "Request too large" }, { status: 413 });
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (String(form.get("website") || ""))
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  let raw: unknown, custom: Record<string, string>;
  try {
    raw = JSON.parse(String(form.get("answers") || "null"));
    const customRaw = JSON.parse(String(form.get("customAnswers") || "{}"));
    custom = Object.fromEntries(
      Object.entries(customRaw)
        .slice(0, 20)
        .map(([key, value]) => [
          key.slice(0, 150),
          String(value).slice(0, 2000),
        ]),
    );
  } catch {
    return NextResponse.json({ error: "Invalid answers" }, { status: 400 });
  }
  const answers = validateAnswers(raw);
  if (!answers)
    return NextResponse.json(
      { error: "Name, brand, industry and valid email are required" },
      { status: 400 },
    );
  const tickets = form
    .getAll("tickets")
    .map((item) => verifyUploadTicket(String(item)));
  if (tickets.length > MAX_FILES || tickets.some((ticket) => !ticket))
    return NextResponse.json(
      { error: "Invalid upload ticket" },
      { status: 400 },
    );

  try {
    const db = labDb();
    const inviteCode = String(form.get("inviteCode") || "");
    const invitation = inviteCode ? await validInvitation(inviteCode) : null;
    if (inviteCode && !invitation)
      return NextResponse.json(
        { error: "Invitation expired or revoked" },
        { status: 400 },
      );
    const ip =
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0] ||
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      "unknown";
    const ipHash = hashToken(
      `${process.env.SESSION_SECRET || "salraza"}:${ip}`,
    );
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count, error: rateError } = await db
      .from("brand_lab_rate_events")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if (rateError) throw rateError;
    if ((count || 0) >= 3)
      return NextResponse.json(
        { error: "Please try again later" },
        { status: 429 },
      );
    const { error: insertRateError } = await db
      .from("brand_lab_rate_events")
      .insert({ ip_hash: ipHash });
    if (insertRateError) throw insertRateError;

    const accessToken = newToken();
    const { data: submission, error: submitError } = await db
      .from("brand_lab_submissions")
      .insert({
        invitation_id: invitation?.id || null,
        access_hash: hashToken(accessToken),
        name: answers.name,
        brand: answers.brand,
        industry: answers.industry,
        email: answers.email,
        answers,
        custom_answers: custom,
      })
      .select("id")
      .single();
    if (submitError || !submission)
      throw submitError || new Error("Submission missing");

    const captions = form.getAll("captions").map(String);
    const storedPaths: string[] = [];
    try {
      for (let index = 0; index < tickets.length; index++) {
        const ticket = tickets[index]!;
        const { data: blob, error: downloadError } = await db.storage
          .from(BRAND_LAB_BUCKET)
          .download(ticket.path);
        if (
          downloadError ||
          !blob ||
          blob.size !== ticket.size ||
          !(await validImage(new Blob([blob], { type: ticket.type })))
        )
          throw downloadError || new Error("Invalid uploaded image");
        const path = `${submission.id}/${ticket.path.split("/")[1]}`;
        const { error: moveError } = await db.storage
          .from(BRAND_LAB_BUCKET)
          .move(ticket.path, path);
        if (moveError) throw moveError;
        storedPaths.push(path);
        const { error: metadataError } = await db
          .from("brand_lab_uploads")
          .insert({
            submission_id: submission.id,
            storage_path: path,
            original_name: ticket.name,
            mime_type: ticket.type,
            caption: (captions[index] || "").slice(0, 500),
            sort_order: index,
          });
        if (metadataError) throw metadataError;
      }
    } catch (error) {
      if (storedPaths.length)
        await db.storage.from(BRAND_LAB_BUCKET).remove(storedPaths);
      await db.from("brand_lab_submissions").delete().eq("id", submission.id);
      throw error;
    }

    const safeName = escapeHtml(answers.name);
    const privateLink = `${new URL(request.url).origin}/brand-lab/passport/${submission.id}?token=${accessToken}`;
    const mailHeader = `<div style="background:#140d0e;color:#f5efe4;padding:32px;font-family:Arial,sans-serif;max-width:600px"><h1 style="color:#f5cd55">SALRAZA</h1>`;
    const mailFooter = `<p style="font-size:12px;color:#b3a5a2">Every brand can be iconic.</p></div>`;
    const [clientMail, studioMail] = await Promise.allSettled([
      sendLabMail(
        answers.email,
        "Your creative passport is with SALRAZA",
        `${mailHeader}<h2>Thank you, ${safeName}.</h2><p>Your creative passport is with our studio. We will review your story and follow up about your complimentary consultation.</p><p><a style="color:#f5cd55" href="${privateLink}">View your private passport</a></p><p>You imagine it. We make it happen.</p>${mailFooter}`,
      ),
      sendLabMail(
        process.env.QUOTE_TO_EMAIL || "salraza.film@gmail.com",
        `New Brand Lab passport: ${answers.brand}`,
        `${mailHeader}<h2>New Brand Lab passport</h2><p>${safeName} · ${escapeHtml(answers.brand)} · ${escapeHtml(answers.industry)}</p><p>Review it in the SALRAZA Studio dashboard.</p>${mailFooter}`,
      ),
    ]);
    return NextResponse.json({
      ok: true,
      privateLink,
      emailSent: clientMail.status === "fulfilled" && clientMail.value,
      notified: studioMail.status === "fulfilled" && studioMail.value,
    });
  } catch (error) {
    console.error("Brand Lab submission failed", error);
    if (tickets.length) return NextResponse.json({ error: "Image uploads are temporarily unavailable. Remove the images and try again." }, { status: 503 });
    const fields: [string, string][] = [
      ["Name", answers.name], ["Brand", answers.brand], ["Email", answers.email],
      ["Industry", answers.industry], ["From", answers.origin], ["Based", answers.based],
      ["Next move", answers.stage], ["Style", answers.direction],
      ["Typography", answers.typography], ["Colors", answers.colors.join(", ")],
      ["Palette", answers.paletteHexes.join(", ")],
      ["Services", answers.services.join(", ")],
      ["Service choices", JSON.stringify(answers.serviceResponses)],
      ["Story", answers.story], ["Inspiration", answers.inspiration],
      ["Goals", answers.goals], ["Ideas", answers.ideas],
      ["Ideal customer", answers.idealCustomer], ["What makes them different", answers.difference],
      ["Notes", answers.notes], ["Links", answers.links.join(", ")],
      ["Social", answers.social],
      ...Object.entries(custom).map(([key, value]): [string, string] => [key, value]),
    ];
    const html = `<div style="font:16px/1.5 Arial,sans-serif;max-width:640px"><h1>New SALRAZA Brand Lab inquiry</h1>${fields.filter(([,value]) => value).map(([key,value]) => `<p><strong>${escapeHtml(key)}:</strong> ${escapeHtml(value).replace(/\n/g, "<br>")}</p>`).join("")}</div>`;
    try {
      const notified = await sendLabMail(process.env.QUOTE_TO_EMAIL || "salraza.film@gmail.com", `Brand Lab inquiry: ${answers.brand}`, html);
      if (!notified) throw new Error("Studio email was rejected");
      const emailSent = await sendLabMail(answers.email, "SALRAZA received your Brand Lab inquiry", `<div style="font:16px/1.5 Arial,sans-serif"><h1>SALRAZA</h1><p>Thank you, ${escapeHtml(answers.name)}. We received your Brand Lab inquiry and will be in touch.</p></div>`).catch(() => false);
      return NextResponse.json({ ok: true, emailSent, notified: true, privateLink: "" });
    } catch (mailError) {
      console.error("Brand Lab email delivery failed", mailError);
      return NextResponse.json({ error: "Could not send your inquiry. Please try again." }, { status: 503 });
    }
  }
}
