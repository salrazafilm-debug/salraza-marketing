"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { COLORS, INDUSTRIES, type BrandLabAnswers } from "@/lib/brand-lab";
import "./journey.css";
type Props = {
  answers: BrandLabAnswers;
  update: <K extends keyof BrandLabAnswers>(
    key: K,
    value: BrandLabAnswers[K],
  ) => void;
  addFiles: (files: FileList | null) => void;
  uploads: { preview: string; caption: string }[];
  removeUpload: (i: number) => void;
  caption: (i: number, v: string) => void;
  download: () => void;
  submit: () => void;
  available: boolean;
  submitting: boolean;
  sent: boolean;
  error: string;
  privateLink: string;
};
const chapters = [
  "Your Brand",
  "Your Style",
  "Your Inspiration",
  "Our Work",
  "Your Passport",
];
const styles = [
  {
    name: "Professional Minimal",
    line: "Clear. Confident. Considered.",
    sample: "Less. Better.",
  },
  { name: "Bold", line: "Unmistakable. Unapologetic.", sample: "MAKE A MARK." },
  {
    name: "Creative",
    line: "Expressive. Original. Yours.",
    sample: "A little unexpected.",
  },
  {
    name: "Luxury",
    line: "Refined. Intentional. Timeless.",
    sample: "The finer details.",
  },
];
const projects = [
  {
    category: "Photography",
    title: "Every frame tells a story.",
    text: "People, energy, and the moments in between. Photography that gives your world a point of view.",
    image: "/portfolio/stadium-lights.jpg",
    service: "Photography",
  },
  {
    category: "Branding & social",
    title: "A world built around your brand.",
    text: "Sery Nails — a visual direction carried through color, typography, imagery, and social content.",
    image: "/brand-lab/sery-nails.webp",
    service: "Brand identity",
  },
  {
    category: "Branding & social",
    title: "Make every detail feel connected.",
    text: "Treasure Booths — a warm, recognizable identity across a complete social presence.",
    image: "/brand-lab/treasure-booths.webp",
    service: "Social media",
  },
  {
    category: "Websites",
    title: "A place for your brand to live.",
    text: "Sery Nails and Crabrolls. Two distinct personalities, expressed through purposeful website design.",
    image: "/brand-lab/websites.webp",
    service: "Website",
  },
];
export function StudioJourney(p: Props) {
  const a = p.answers;
  const [section, setSection] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [project, setProject] = useState(0);
  const [notice, setNotice] = useState("");
  const [link, setLink] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("salraza-journey-v2") || "null",
      );
      if (saved)
        queueMicrotask(() =>
          setSection(Math.max(0, Math.min(4, Number(saved.section) || 0))),
        );
    } catch {}
    queueMicrotask(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (loaded)
      localStorage.setItem("salraza-journey-v2", JSON.stringify({ section }));
  }, [section, loaded]);
  const identityDone = !!(
    a.name.trim() &&
    a.brand.trim() &&
    a.industry.trim() &&
    a.stage
  );
  const styleDone = !!(
    styles.some((s) => s.name === a.direction) && a.colors.length
  );
  const progress = Math.round(
    ([
      a.name.trim(),
      a.brand.trim(),
      a.industry.trim(),
      a.stage,
      styles.some((s) => s.name === a.direction),
      a.colors.length,
      styles.some((s) => s.name === a.direction) && a.typography,
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email),
    ].filter(Boolean).length /
      8) *
      100,
  );
  const palette = a.colors.map(
    (n, i) =>
      a.paletteHexes?.[i] || COLORS.find((c) => c.name === n)?.hex || "#6c1830",
  );
  const brandFont =
    a.typography === "Handwritten"
      ? "var(--font-caveat-brush)"
      : a.typography === "Elegant"
        ? "Georgia,serif"
        : a.typography === "Minimal"
          ? "var(--font-bricolage)"
          : "var(--font-unbounded)";
  function go(i: number) {
    setSection(i);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => heading.current?.focus());
  }
  function next() {
    if (section === 0 && !identityDone) {
      setNotice("Add your name, brand, profession, and next move to continue.");
      return;
    }
    if (section === 1 && !styleDone) {
      setNotice(
        "Choose a style and at least one color. You can change them later.",
      );
      return;
    }
    go(Math.min(4, section + 1));
  }
  function color(name: string) {
    const index = a.colors.indexOf(name);
    if (index >= 0) {
      p.update(
        "colors",
        a.colors.filter((n) => n !== name),
      );
      p.update(
        "paletteHexes",
        palette.filter((_, i) => i !== index),
      );
    } else {
      p.update("colors", [...a.colors, name]);
      p.update("paletteHexes", [
        ...palette,
        COLORS.find((c) => c.name === name)!.hex,
      ]);
    }
  }
  function interest(service: string) {
    p.update(
      "services",
      a.services.includes(service)
        ? a.services.filter((s) => s !== service)
        : [...a.services, service],
    );
  }
  function addLink() {
    try {
      const url = new URL(link);
      if (!["https:", "http:"].includes(url.protocol)) throw Error();
      p.update("links", [...a.links, url.href]);
      setLink("");
      setNotice("");
    } catch {
      setNotice("Add a full link beginning with https://");
    }
  }
  const title = [
    "LET’S DISCOVER YOUR BRAND.",
    "Make it feel like you.",
    "What speaks to you?",
    "See what we create.",
    "Your world. All together.",
  ][section];
  return (
    <div
      className={`lab lab-section-${section}`}
      style={
        {
          "--client-font": brandFont,
          "--client-color": palette[0] || "#68172b",
        } as React.CSSProperties
      }
    >
      <header className="lab-header">
        <Link href="/" aria-label="SALRAZA home" className="lab-logo">
          SALRAZA<span aria-hidden>✦</span>
        </Link>
        <span className="lab-header-title">The Brand Lab</span>
        <button
          onClick={() => {
            p.download();
            setNotice(
              "Your draft is saved on this device. A copy has also been downloaded.",
            );
          }}
        >
          Save draft
        </button>
        <Link href="/">Exit</Link>
      </header>
      <div className="lab-progress">
        <div className="lab-progress-label">
          <strong>
            0{section + 1} / 05 — {chapters[section]}
          </strong>
          <span>{p.sent ? 100 : progress}% complete</span>
        </div>
        <div
          className="lab-track"
          role="progressbar"
          aria-label="Discovery progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={p.sent ? 100 : progress}
        >
          <span
            style={{ transform: `scaleX(${(p.sent ? 100 : progress) / 100})` }}
          />
        </div>
        <nav aria-label="Brand Lab chapters">
          {chapters.map((c, i) => (
            <button
              key={c}
              aria-label={`${i + 1}. ${c}`}
              aria-current={i === section ? "step" : undefined}
              onClick={() => go(i)}
            >
              <i>{i + 1}</i>
              <span>{c}</span>
            </button>
          ))}
        </nav>
      </div>
      <main className="lab-main">
        <div className="lab-heading">
          <p>The Brand Lab / Chapter 0{section + 1}</p>
          <h1 ref={heading} tabIndex={-1}>
            {title}
          </h1>
        </div>
        {section === 0 && (
          <form
            className="lab-intro-form"
            onSubmit={(e) => {
              e.preventDefault();
              next();
            }}
          >
            <div className="lab-fields">
              <label>
                <span>
                  <b>01</b> Your name
                </span>
                <input
                  autoComplete="given-name"
                  value={a.name}
                  onChange={(e) => p.update("name", e.target.value)}
                  placeholder="What should we call you?"
                  maxLength={120}
                />
              </label>
              <label>
                <span>
                  <b>02</b> Brand name
                </span>
                <input
                  autoComplete="organization"
                  value={a.brand}
                  onChange={(e) => p.update("brand", e.target.value)}
                  placeholder="Your brand or business"
                  maxLength={160}
                />
              </label>
              <label>
                <span>
                  <b>03</b> What do you do?
                </span>
                <input
                  list="professions"
                  value={a.industry}
                  onChange={(e) => p.update("industry", e.target.value)}
                  placeholder="Find your profession or enter your own"
                  maxLength={120}
                />
                <datalist id="professions">
                  {INDUSTRIES.map((i) => (
                    <option key={i}>{i}</option>
                  ))}
                </datalist>
              </label>
              <fieldset>
                <legend>
                  <b>04</b> What’s your next move?
                </legend>
                <div className="lab-moves">
                  {["Launch", "Refresh", "Grow", "Just exploring"].map((v) => (
                    <button
                      type="button"
                      key={v}
                      aria-pressed={a.stage === v}
                      onClick={() => p.update("stage", v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <button type="submit" className="lab-primary lab-intro-continue">
              Continue <span>→</span>
            </button>
          </form>
        )}
        {section === 1 && (
          <>
            <div className="lab-style-options">
              {styles.map((s, i) => (
                <button
                  key={s.name}
                  className={`lab-style-option style-${i}`}
                  aria-pressed={a.direction === s.name}
                  onClick={() => p.update("direction", s.name)}
                >
                  <span className="lab-option-name">
                    0{i + 1} / {s.name}
                  </span>
                  <strong>{s.sample}</strong>
                  <span>{s.line}</span>
                  <i>{a.direction === s.name ? "✓" : "+"}</i>
                </button>
              ))}
            </div>
            <div className="lab-style-details">
              <section>
                <h2>Your color story.</h2>
                <p>Choose a few. Make them your own.</p>
                <div className="lab-colors">
                  {COLORS.map((c) => (
                    <button
                      key={c.name}
                      aria-label={c.name}
                      aria-pressed={a.colors.includes(c.name)}
                      onClick={() => color(c.name)}
                    >
                      <i style={{ background: c.hex }} />
                      {c.name}
                    </button>
                  ))}
                </div>
                <div className="lab-shades">
                  {a.colors.map((n, i) => (
                    <label key={n}>
                      <input
                        type="color"
                        aria-label={`Refine ${n}`}
                        value={palette[i]}
                        onChange={(e) =>
                          p.update(
                            "paletteHexes",
                            palette.map((hex, j) =>
                              j === i ? e.target.value : hex,
                            ),
                          )
                        }
                      />
                      <span>
                        {n}
                        <small>{palette[i]}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </section>
              <section>
                <h2>Give your name a voice.</h2>
                <div className="lab-font-options">
                  {["Bold", "Minimal", "Elegant", "Handwritten"].map((font) => (
                    <button
                      className={`font-${font.toLowerCase()}`}
                      aria-pressed={a.typography === font}
                      key={font}
                      onClick={() => p.update("typography", font)}
                    >
                      <strong>{a.brand || "Your Brand"}</strong>
                      <span>{font}</span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}
        {section === 2 && (
          <div className="lab-inspiration">
            <p className="lab-lead">
              A photo, a color, a feeling. Bring what you love—or leave this
              chapter open.
            </p>
            <div
              className="lab-drop"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                p.addFiles(e.dataTransfer.files);
              }}
            >
              <span aria-hidden>+</span>
              <h2>A little inspiration goes a long way.</h2>
              <p>Up to 6 images, 8 MB each. JPG, PNG, WebP, or HEIC.</p>
              <button onClick={() => fileInput.current?.click()}>
                Choose images
              </button>
              <input
                hidden
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic"
                multiple
                onChange={(e) => {
                  p.addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>
            {p.uploads.length > 0 && (
              <div className="lab-uploads">
                {p.uploads.map((u, i) => (
                  <figure key={u.preview}>
                    <img src={u.preview} alt={`Your reference ${i + 1}`} />
                    <input
                      aria-label={`Caption ${i + 1}`}
                      value={u.caption}
                      placeholder="What do you love about this?"
                      onChange={(e) => p.caption(i, e.target.value)}
                    />
                    <button onClick={() => p.removeUpload(i)}>Remove</button>
                  </figure>
                ))}
              </div>
            )}
            <label className="lab-note">
              A link you love
              <div className="lab-link">
                <input
                  type="url"
                  placeholder="https://…"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                />
                <button onClick={addLink}>Add link</button>
              </div>
            </label>
            {a.links.map((url, i) => (
              <div className="lab-saved-link" key={url + i}>
                <a href={url} target="_blank" rel="noreferrer">
                  {url}
                </a>
                <button
                  onClick={() =>
                    p.update(
                      "links",
                      a.links.filter((_, j) => j !== i),
                    )
                  }
                >
                  Remove
                </button>
              </div>
            ))}
            <label className="lab-note">
              Anything else on your mind?
              <textarea
                value={a.notes}
                onChange={(e) => p.update("notes", e.target.value)}
                placeholder="An idea, a symbol, a dream…"
                rows={3}
              />
            </label>
          </div>
        )}
        {section === 3 && (
          <>
            <div
              className="lab-work-tabs"
              role="group"
              aria-label="Explore our work"
            >
              {["Photography", "Branding & social", "Websites"].map((cat) => (
                <button
                  key={cat}
                  aria-pressed={projects[project].category === cat}
                  onClick={() =>
                    setProject(projects.findIndex((p) => p.category === cat))
                  }
                >
                  {cat}
                </button>
              ))}
            </div>
            <article className={`lab-project project-${project}`}>
              <div className="lab-project-art">
                <img
                  src={projects[project].image}
                  alt={
                    projects[project].category === "Websites"
                      ? "Sery Nails and Crabrolls website hero designs"
                      : projects[project].title
                  }
                />
              </div>
              <div className="lab-project-copy">
                <span>Selected work / SALRAZA</span>
                <h2>{projects[project].title}</h2>
                <p>{projects[project].text}</p>
                <button
                  className="lab-interest"
                  aria-pressed={a.services.includes(projects[project].service)}
                  onClick={() => interest(projects[project].service)}
                >
                  {a.services.includes(projects[project].service)
                    ? "✓ Added to your passport"
                    : "I’d love something like this"}
                </button>
                <div className="lab-project-arrows">
                  <button
                    aria-label="Previous project"
                    onClick={() =>
                      setProject(
                        (project + projects.length - 1) % projects.length,
                      )
                    }
                  >
                    ←
                  </button>
                  <span>0{project + 1} / 04</span>
                  <button
                    aria-label="Next project"
                    onClick={() => setProject((project + 1) % projects.length)}
                  >
                    →
                  </button>
                </div>
              </div>
            </article>
            {project === 0 && (
              <div className="lab-photo-strip">
                {[
                  "lady-marksmen-jerseys",
                  "crew-team-photo",
                  "catering-event",
                ].map((n) => (
                  <img
                    key={n}
                    loading="lazy"
                    src={`/portfolio/${n}.jpg`}
                    alt="SALRAZA portfolio photography"
                  />
                ))}
              </div>
            )}
          </>
        )}
        {section === 4 && (
          <>
            <div className={`lab-passport ${open ? "is-open" : ""}`}>
              <button
                className="lab-passport-cover"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                aria-label={
                  open
                    ? "Close creative passport"
                    : "Open your creative passport"
                }
              >
                <span>SALRAZA</span>
                <svg viewBox="0 0 100 100" aria-hidden>
                  <circle cx="50" cy="50" r="27" />
                  <path d="M50 6V15M50 85V94M6 50H15M85 50H94M19 19L26 26M74 74L81 81M19 81L26 74M74 26L81 19" />
                </svg>
                <strong>
                  CREATIVE
                  <br />
                  PASSPORT
                </strong>
                <small>{a.brand || "Your next chapter"}</small>
                <em>{open ? "Tap to close" : "Open your next chapter →"}</em>
              </button>
              <div
                className="lab-passport-spread"
                aria-hidden={!open}
                inert={!open}
              >
                <section>
                  <span>Your next chapter</span>
                  <h2>{a.brand || "Your brand"}</h2>
                  <p>{a.industry || "Your world"}</p>
                  <i>A story worth seeing.</i>
                  <small>{a.name}</small>
                </section>
                <section>
                  <span>Your direction</span>
                  <dl>
                    <dt>Style</dt>
                    <dd>{a.direction || "Open to exploration"}</dd>
                    <dt>Colors</dt>
                    <dd className="lab-passport-swatches">
                      {palette.length
                        ? palette.map((hex, i) => (
                            <i
                              key={i}
                              style={{ background: hex }}
                              title={hex}
                            />
                          ))
                        : "To be discovered"}
                    </dd>
                    <dt>Typography</dt>
                    <dd>{a.typography}</dd>
                    <dt>Next move</dt>
                    <dd>{a.stage || "Explore"}</dd>
                    <dt>Interested in</dt>
                    <dd>
                      {a.services.join(" + ") || "Let’s explore together"}
                    </dd>
                  </dl>
                  <small>Imagined with SALRAZA</small>
                </section>
              </div>
            </div>
            <div className="lab-passport-tools">
              {open && (
                <button onClick={() => setOpen(false)}>Close passport</button>
              )}
              <button onClick={() => go(0)}>Edit my choices</button>
              <button onClick={p.download}>Download passport</button>
            </div>
            <div className="lab-contact">
              <h2>Let’s create together.</h2>
              <p>
                A complimentary creative conversation about where you could go
                next.
              </p>
              <label>
                Your email
                <input
                  type="email"
                  autoComplete="email"
                  value={a.email}
                  placeholder="you@yourbrand.com"
                  onChange={(e) => p.update("email", e.target.value)}
                />
              </label>
              <button
                className="lab-primary"
                disabled={!p.available || p.submitting || p.sent}
                onClick={p.submit}
              >
                {p.submitting
                  ? "Sending your passport…"
                  : p.sent
                    ? "Passport received"
                    : "Send my passport →"}
              </button>
              {!p.available && (
                <p className="lab-fine">
                  Online submissions are currently unavailable. Download your
                  passport to keep your choices.
                </p>
              )}
              {p.sent && (
                <p role="status">
                  Your vision is with SALRAZA.{" "}
                  <a href={p.privateLink}>View your private passport</a>
                </p>
              )}
              <small>
                Your information is used to respond to your inquiry.
              </small>
            </div>
          </>
        )}
        {(notice || p.error) && (
          <p className="lab-notice" role="status">
            {notice || p.error}
          </p>
        )}
      </main>
      <footer className="lab-footer">
        <button disabled={section === 0} onClick={() => go(section - 1)}>
          ← Back
        </button>
        <small>
          Your answers save as you go.
          <br />
          Images stay in this tab until submitted.
        </small>
        {section > 0 && section < 4 && (
          <button className="lab-primary" onClick={next}>
            {section === 2 ? "Continue / skip" : "Continue"} →
          </button>
        )}
        <span className="lab-footer-sign">Your vision. Our craft.</span>
      </footer>
    </div>
  );
}
