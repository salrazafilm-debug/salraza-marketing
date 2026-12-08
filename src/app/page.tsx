import { SiteHeader } from "@/components/SiteHeader";
import { Footer } from "@/components/Footer";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { IntroLoader } from "@/components/cinema/IntroLoader";
import { RecBar } from "@/components/cinema/RecBar";
import { PHOTOS } from "@/components/cinema/photos";
import { HomeSections, ThemeScope } from "@/components/site/HomeSections";
import { getHomepageLayout } from "@/lib/site-layout";

// Reads the portfolio and the editable layout from the database — render
// per-request so admin changes show up immediately.
export const dynamic = "force-dynamic";

const PRELOAD = PHOTOS.map((p) => p.thumb);

export default async function Home() {
  const savedLayout = await getHomepageLayout();
  const sections = savedLayout.sections.map((section) => {
    if (section.type === "hero") return { ...section, text: { ...section.text, sig: "DC, MD, VA — Video & Photography Media Team" } };
    if (section.type === "statement" && section.text.eyebrow?.toLowerCase() === "bruce") return { ...section, text: { ...section.text, eyebrow: "SALRAZA" } };
    if (section.type === "about" && (!section.text.title || section.text.title.toLowerCase() === "bruce")) return { ...section, text: { ...section.text, title: "The SALRAZA team" } };
    return section;
  });
  const vaultIndex = sections.findIndex((section) => section.type === "vault");
  const labIndex = sections.findIndex((section) => section.type === "quote");
  if (vaultIndex >= 0 && labIndex > vaultIndex) {
    const [lab] = sections.splice(labIndex, 1);
    sections.splice(vaultIndex, 0, lab);
  }
  const layout = {
    ...savedLayout,
    sections,
  };
  return (
    <ThemeScope theme={layout.theme}>
      <IntroLoader preload={PRELOAD} />
      <SiteHeader revealImmediately />
      <main className="overflow-x-clip">
        <HomeSections layout={layout} slots={{ gallery: <PortfolioGrid limit={6} />, quote: null }} />
      </main>
      <Footer />
      <RecBar />
    </ThemeScope>
  );
}
