import { notFound } from "next/navigation";
import { BRAND_LAB_BUCKET, hashToken, labDb } from "@/lib/brand-lab-server";
import type { BrandLabAnswers } from "@/lib/brand-lab";
import "@/components/brand-lab/brand-lab.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: "Private Creative Passport | SALRAZA" },
  robots: { index: false, follow: false },
};

export default async function PrivatePassport({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token } = await searchParams;
  if (
    !/^[0-9a-f-]{36}$/.test(id) ||
    !token ||
    !/^[A-Za-z0-9_-]{16,100}$/.test(token)
  )
    notFound();
  const db = labDb();
  const { data } = await db
    .from("brand_lab_submissions")
    .select("brand,name,industry,answers,created_at")
    .eq("id", id)
    .eq("access_hash", hashToken(token))
    .maybeSingle();
  if (!data) notFound();
  const answers = data.answers as BrandLabAnswers;
  const { data: uploads } = await db
    .from("brand_lab_uploads")
    .select("storage_path,caption,original_name")
    .eq("submission_id", id)
    .order("sort_order");
  const images = await Promise.all(
    (uploads || []).map(async (upload) => {
      const { data: url } = await db.storage
        .from(BRAND_LAB_BUCKET)
        .createSignedUrl(upload.storage_path, 300);
      return { ...upload, url: url?.signedUrl || "" };
    }),
  );
  return (
    <main className="brand-lab bl-private-passport" data-mode="dark">
      <div className="bl-private-inner">
        <p className="bl-script">SALRAZA / The Brand Lab</p>
        <h1>{data.brand}</h1>
        <p>
          Private Creative Passport ·{" "}
          {new Date(data.created_at).toLocaleDateString()}
        </p>
        <div className="bl-passport">
          <div className="bl-passport-cover">
            <span>Your vision. Our craft.</span>
            <strong>{data.brand}</strong>
            <small>A creative exploration by SALRAZA</small>
          </div>
          <div className="bl-passport-details">
            <dl>
              <dt>Name</dt>
              <dd>{data.name}</dd>
              <dt>Industry</dt>
              <dd>{data.industry}</dd>
              <dt>Story</dt>
              <dd>{answers.story || "—"}</dd>
              <dt>Identity</dt>
              <dd>{answers.personality || "—"}</dd>
              <dt>Palette</dt>
              <dd>{answers.colors?.join(", ") || "—"}</dd>
              <dt>Typography</dt>
              <dd>{answers.typography || "—"}</dd>
              <dt>Direction</dt>
              <dd>{answers.direction || "—"}</dd>
              <dt>Goals</dt>
              <dd>{answers.goals || "—"}</dd>
              <dt>Ideas</dt>
              <dd>{answers.ideas || "—"}</dd>
              <dt>Services</dt>
              <dd>{answers.services?.join(", ") || "—"}</dd>
            </dl>
          </div>
        </div>
        {images.length > 0 && (
          <>
            <h2>Your inspiration</h2>
            <div className="bl-private-images">
              {images
                .filter((image) => image.url)
                .map((image) => (
                  <figure key={image.storage_path}>
                    <img
                      src={image.url}
                      alt={image.caption || image.original_name}
                    />
                    <figcaption>{image.caption}</figcaption>
                  </figure>
                ))}
            </div>
          </>
        )}
        <p className="bl-concept">
          This private passport is an exploratory record of your ideas. Keep its
          link private.
        </p>
      </div>
    </main>
  );
}
