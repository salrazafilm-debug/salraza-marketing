import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      submissionsAvailable: Boolean(
        process.env.RESEND_API_KEY,
      ),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
