import { NextResponse } from "next/server";
import { labDb } from "@/lib/brand-lab-server";

export async function GET() {
  try {
    const { data, error } = await labDb()
      .from("brand_lab_asset_library")
      .select("id,category,title,image_url,industry")
      .eq("active", true)
      .order("sort_order")
      .limit(200);
    if (error) throw error;
    return NextResponse.json(
      { assets: data },
      { headers: { "Cache-Control": "public, max-age=0, s-maxage=300" } },
    );
  } catch {
    return NextResponse.json(
      { assets: [] },
      { headers: { "Cache-Control": "public, max-age=0, s-maxage=60" } },
    );
  }
}
