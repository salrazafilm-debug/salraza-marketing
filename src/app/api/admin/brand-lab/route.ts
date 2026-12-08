import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import {
  BRAND_LAB_BUCKET,
  hashToken,
  labDb,
  newToken,
} from "@/lib/brand-lab-server";

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || new URL(origin).host === new URL(request.url).host;
}

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;
  try {
    const db = labDb();
    const [submissions, invitations, boards, assets, uploads] =
      await Promise.all([
        db
          .from("brand_lab_submissions")
          .select(
            "id,name,brand,industry,email,status,consultation_notes,answers,created_at",
          )
          .order("created_at", { ascending: false })
          .limit(100),
        db
          .from("brand_lab_invitations")
          .select(
            "id,client_name,brand_name,welcome,photo_url,custom_questions,visual_options,expires_at,revoked_at,created_at",
          )
          .order("created_at", { ascending: false })
          .limit(100),
        db.from("brand_lab_vision_boards").select("*").limit(100),
        db
          .from("brand_lab_asset_library")
          .select("*")
          .order("sort_order")
          .limit(200),
        db
          .from("brand_lab_uploads")
          .select(
            "id,submission_id,storage_path,original_name,caption,sort_order",
          )
          .order("sort_order")
          .limit(300),
      ]);
    if (
      submissions.error ||
      invitations.error ||
      boards.error ||
      assets.error ||
      uploads.error
    )
      throw new Error("Brand Lab tables unavailable");
    const signedUploads = await Promise.all(
      (uploads.data || []).map(async (item) => {
        const { data } = await db.storage
          .from(BRAND_LAB_BUCKET)
          .createSignedUrl(item.storage_path, 300);
        return { ...item, url: data?.signedUrl || "" };
      }),
    );
    return NextResponse.json(
      {
        submissions: submissions.data,
        invitations: invitations.data,
        boards: boards.data,
        assets: assets.data,
        uploads: signedUploads,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Brand Lab database unavailable" },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const kind = String(body.kind || "");
  const db = labDb();
  if (kind === "invitation") {
    const code = newToken();
    const questions = Array.isArray(body.questions)
      ? body.questions
          .filter((item): item is string => typeof item === "string")
          .slice(0, 20)
          .map((item) => item.slice(0, 150))
      : [];
    const visualOptions = Array.isArray(body.visualOptions)
      ? body.visualOptions.slice(0, 12).flatMap((item) => {
          if (!item || typeof item !== "object") return [];
          const value = item as { name?: unknown; image?: unknown };
          const name = String(value.name || "").slice(0, 100),
            image = String(value.image || "").slice(0, 1000);
          return name &&
            (image.startsWith("/portfolio/") || /^https:\/\//.test(image))
            ? [{ name, image }]
            : [];
        })
      : [];
    const expires =
      typeof body.expiresAt === "string" && body.expiresAt
        ? new Date(body.expiresAt)
        : null;
    if (expires && Number.isNaN(expires.getTime()))
      return NextResponse.json(
        { error: "Invalid expiration" },
        { status: 400 },
      );
    const { data, error } = await db
      .from("brand_lab_invitations")
      .insert({
        code_hash: hashToken(code),
        client_name: String(body.name || "").slice(0, 120),
        brand_name: String(body.brand || "").slice(0, 160),
        welcome: String(body.welcome || "").slice(0, 2000),
        photo_url:
          typeof body.photo === "string" && /^https:\/\//.test(body.photo)
            ? body.photo.slice(0, 1000)
            : null,
        custom_questions: questions,
        visual_options: visualOptions,
        expires_at: expires?.toISOString() || null,
      })
      .select("id")
      .single();
    if (error || !data)
      return NextResponse.json(
        { error: "Could not create invitation" },
        { status: 503 },
      );
    return NextResponse.json({
      id: data.id,
      link: `${new URL(request.url).origin}/brand-lab?invite=${code}`,
    });
  }
  if (kind === "asset") {
    const category = String(body.category || "").slice(0, 80),
      title = String(body.title || "").slice(0, 160),
      image = String(body.image || "");
    if (
      !category ||
      !title ||
      (!/^https:\/\//.test(image) && !image.startsWith("/portfolio/"))
    )
      return NextResponse.json(
        { error: "Category, title and safe image URL required" },
        { status: 400 },
      );
    const { error } = await db
      .from("brand_lab_asset_library")
      .insert({
        category,
        title,
        image_url: image.slice(0, 1000),
        source_note: String(body.source || "").slice(0, 500),
        industry: String(body.industry || "").slice(0, 100),
      });
    return error
      ? NextResponse.json({ error: "Could not add asset" }, { status: 503 })
      : NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

export async function PATCH(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const id = String(body.id || "");
  if (!/^[0-9a-f-]{36}$/.test(id))
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  const db = labDb();
  if (body.kind === "revoke") {
    const { error } = await db
      .from("brand_lab_invitations")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", id);
    return error
      ? NextResponse.json(
          { error: "Could not revoke invitation" },
          { status: 503 },
        )
      : NextResponse.json({ ok: true });
  }
  if (body.kind === "submission") {
    const status = String(body.status || "");
    if (!["new", "reviewing", "consultation", "closed"].includes(status))
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    const { error } = await db
      .from("brand_lab_submissions")
      .update({
        status,
        consultation_notes: String(body.notes || "").slice(0, 10000),
      })
      .eq("id", id);
    return error
      ? NextResponse.json(
          { error: "Could not update submission" },
          { status: 503 },
        )
      : NextResponse.json({ ok: true });
  }
  if (body.kind === "vision") {
    const fields = [
      "direction",
      "logo_concepts",
      "website_direction",
      "photography_ideas",
      "cinematography_ideas",
      "social_strategy",
      "recommended_services",
      "next_steps",
    ] as const;
    const values = Object.fromEntries(
      fields.map((field) => [field, String(body[field] || "").slice(0, 5000)]),
    );
    const { error } = await db
      .from("brand_lab_vision_boards")
      .upsert(
        { submission_id: id, ...values, updated_at: new Date().toISOString() },
        { onConflict: "submission_id" },
      );
    return error
      ? NextResponse.json(
          { error: "Could not save Vision Board" },
          { status: 503 },
        )
      : NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
