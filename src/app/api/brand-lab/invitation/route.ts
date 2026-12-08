import { NextResponse } from "next/server";
import { validInvitation } from "@/lib/brand-lab-server";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code") ?? "";
  try {
    const invitation = await validInvitation(code);
    if (!invitation)
      return NextResponse.json(
        { error: "Invitation unavailable" },
        { status: 404 },
      );
    return NextResponse.json(
      {
        name: invitation.client_name,
        brand: invitation.brand_name,
        welcome: invitation.welcome,
        photo: invitation.photo_url,
        questions: invitation.custom_questions,
        visualOptions: invitation.visual_options,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Invitation unavailable" },
      { status: 503 },
    );
  }
}
