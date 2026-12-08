import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      submissionsAvailable: Boolean(
        process.env.SUPABASE_URL &&
          process.env.SUPABASE_SECRET_KEY &&
          process.env.SESSION_SECRET,
      ),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
