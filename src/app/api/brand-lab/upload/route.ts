import { NextResponse } from "next/server";
import {
  BRAND_LAB_BUCKET,
  MAX_FILE_SIZE,
  hashToken,
  labDb,
  signUploadTicket,
} from "@/lib/brand-lab-server";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const name = String(body.name || "").slice(0, 200);
  const type = String(body.type || "");
  const size = Number(body.size);
  const ext = (
    {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/heic": "heic",
    } as Record<string, string>
  )[type];
  if (
    !name ||
    !ext ||
    !Number.isSafeInteger(size) ||
    size <= 0 ||
    size > MAX_FILE_SIZE
  )
    return NextResponse.json({ error: "Unsupported image" }, { status: 400 });
  try {
    const db = labDb();
    const ip =
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0] ||
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      "unknown";
    const ipHash = hashToken(
      `${process.env.SESSION_SECRET || "salraza"}:${ip}:upload`,
    );
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count, error: rateError } = await db
      .from("brand_lab_rate_events")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if (rateError) throw rateError;
    if ((count || 0) >= 18)
      return NextResponse.json(
        { error: "Upload limit reached" },
        { status: 429 },
      );
    const path = `staging/${crypto.randomUUID()}.${ext}`;
    const { data, error } = await db.storage
      .from(BRAND_LAB_BUCKET)
      .createSignedUploadUrl(path);
    if (error || !data) throw error || new Error("No signed URL");
    const { error: insertError } = await db
      .from("brand_lab_rate_events")
      .insert({ ip_hash: ipHash });
    if (insertError) throw insertError;
    return NextResponse.json({
      signedUrl: data.signedUrl,
      ticket: signUploadTicket({
        path,
        name,
        type,
        size,
        expires: Date.now() + 2 * 60 * 60 * 1000,
      }),
    });
  } catch (error) {
    console.error("Brand Lab upload preparation failed", error);
    return NextResponse.json({ error: "Upload unavailable" }, { status: 503 });
  }
}
