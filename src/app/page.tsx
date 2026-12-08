import { SiteHeader } from "@/components/SiteHeader";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { QuoteForm } from "@/components/QuoteForm";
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
  const layout = await getHomepageLayout();
  return (
    <ThemeScope theme={layout.theme}>
      <IntroLoader preload={PRELOAD} />
      <SiteHeader revealImmediately />
      <main className="overflow-x-clip">
        <HomeSections layout={layout} slots={{ gallery: <PortfolioGrid limit={6} />, quote: <QuoteForm /> }} />
        <section className="mx-auto max-w-[1200px] border-t border-line px-4 py-20 sm:px-6" aria-labelledby="brand-lab-heading">
          <p className="font-script text-3xl text-spark">A free creative experience by SALRAZA</p>
          <div className="mt-5 grid items-end gap-8 md:grid-cols-[1.5fr_1fr]">
            <h2 id="brand-lab-heading" className="font-display text-4xl font-black leading-tight text-ink sm:text-6xl">YOU HAVE A STORY.<br />LET&apos;S MAKE IT ICONIC.</h2>
            <div><p className="mb-6 max-w-md text-lg text-ink-muted">Explore your colors, visual direction and creative possibilities in The Brand Lab.</p><Link href="/brand-lab" className="focus-brand inline-flex bg-spark px-6 py-4 font-bold text-on-highlighter hover:bg-accent hover:text-white">Enter the Brand Lab</Link></div>
          </div>
        </section>
      </main>
      <Footer />
      <RecBar />
    </ThemeScope>
  );
}
