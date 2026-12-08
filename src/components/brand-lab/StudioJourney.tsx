"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  COLORS,
  INDUSTRIES,
  SERVICES,
  ideaSuggestions,
  type BrandLabAnswers,
} from "@/lib/brand-lab";
import "./studio-journey.css";
import { FutureStudio } from "./FutureStudio";

type Props = {
  answers: BrandLabAnswers;
  update: <K extends keyof BrandLabAnswers>(
    key: K,
    value: BrandLabAnswers[K],
  ) => void;
  addFiles: (files: FileList | null) => void;
  uploads: { preview: string; caption: string }[];
  removeUpload: (index: number) => void;
  caption: (index: number, value: string) => void;
  download: () => void;
  submit: () => void;
  available: boolean;
  submitting: boolean;
  sent: boolean;
  error: string;
  privateLink: string;
};
const STEPS = [
  "name",
  "brand",
  "industry",
  "origin",
  "based",
  "inspiration",
  "goals",
  "style",
  "typography",
  "colors",
  "symbols",
  "uploads",
  "future",
  "passport",
];
const CHAPTERS = [
  "You & Your Brand",
  "Define Your Style",
  "Build Your Identity",
  "See Your Future",
  "Your Creative Passport",
];
const STYLES = [
  "Cinematic",
  "Clean",
  "Modern",
  "Vintage",
  "Streetwear",
  "Luxury",
  "Minimal",
  "Bold",
  "Artistic",
];
const IMAGES = [
  "stadium-lights",
  "soccer-huddle",
  "crew-team-photo",
  "catering-event",
  "lady-marksmen-jerseys",
  "festival-fireworks",
  "marksmen-handshake",
  "volleyball-game",
  "marksmen-boys-jerseys",
];
const photo = (index: number) =>
  `/portfolio/${IMAGES[index % IMAGES.length]}.jpg`;

export function StudioJourney(p: Props) {
  const [step, setStep] = useState(-1);
  const [ready, setReady] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const [shades, setShades] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [resumeStep, setResumeStep] = useState(0);
  useEffect(() => {
    try {
      const draft = JSON.parse(
        localStorage.getItem("salraza-studio-progress") || "null",
      );
      if (draft)
        queueMicrotask(() => {
          setCompleted(draft.completed || []);
          setShades(draft.shades || {});
          setResumeStep(
            Number.isInteger(draft.step)
              ? Math.max(0, Math.min(13, draft.step))
              : 0,
          );
        });
    } catch {}
    queueMicrotask(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready)
      localStorage.setItem(
        "salraza-studio-progress",
        JSON.stringify({
          completed,
          shades,
          step: step >= 0 ? step : resumeStep,
        }),
      );
  }, [completed, shades, ready, step, resumeStep]);
  const a = p.answers;
  const current = STEPS[step];
  const chapter =
    step < 7 ? 0 : step < 9 ? 1 : step < 12 ? 2 : step === 12 ? 3 : 4;
  const palette = a.colors.map(
    (name) =>
      shades[name] || COLORS.find((c) => c.name === name)?.hex || "#401b24",
  );
  const font =
    a.typography === "Handwritten"
      ? "var(--font-caveat-brush)"
      : a.typography === "Elegant" || a.direction === "Luxury"
        ? "Georgia, serif"
        : a.typography === "Minimal"
          ? "var(--font-bricolage)"
          : "var(--font-unbounded)";
  const next = () => {
    const value =
      current === "style"
        ? a.direction
        : current === "typography"
          ? a.typography
          : current === "uploads"
            ? p.uploads.length
            : current === "future"
              ? true
              : a[current as keyof BrandLabAnswers];
    if (Array.isArray(value) ? value.length > 0 : Boolean(value))
      setCompleted((v) => [...new Set([...v, current])]);
    p.update("paletteHexes", palette);
    setStep((v) => Math.min(STEPS.length - 1, v + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const field = (key: keyof BrandLabAnswers, label: string, multi = false) => (
    <label className="sj-answer">
      <span>{label}</span>
      {multi ? (
        <textarea
          autoFocus
          value={String(a[key])}
          onChange={(e) => p.update(key, e.target.value as never)}
          rows={3}
        />
      ) : (
        <input
          autoFocus
          list={key === "industry" ? "sj-industries" : undefined}
          value={String(a[key])}
          onChange={(e) => p.update(key, e.target.value as never)}
          placeholder="Start here…"
        />
      )}
      <datalist id="sj-industries">
        {INDUSTRIES.map((i) => (
          <option key={i}>{i}</option>
        ))}
      </datalist>
    </label>
  );
  const titles: Record<string, string> = {
    name: "Every story starts with someone.",
    brand: `${a.name || "So"}, what are you building?`,
    industry: `What does ${a.brand || "your brand"} do?`,
    origin: "Where does your story begin?",
    based: "Where is your world now?",
    inspiration: "What sparked the idea?",
    goals: "How far do you want to go?",
    style: "What feels like you?",
    typography: "See your name in a different light.",
    colors: "Find your color story.",
    symbols: "The little things mean everything.",
    uploads: "Bring your inspiration into focus.",
    future: `Welcome to the future of ${a.brand || "your brand"}.`,
    passport: "Your world. All together.",
  };
  return (
    <div
      className={`sj-root sj-style-${a.direction.toLowerCase()}`}
      style={
        {
          "--sj-brand": palette[0] || "#5a1c29",
          "--sj-accent": palette[1] || "#f5cd55",
          "--sj-brand-font": font,
        } as React.CSSProperties
      }
    >
      <header className="sj-header">
        <Link href="/" className="sj-logo">
          SALRAZA
        </Link>
        <span>The Brand Lab</span>
        <button
          onClick={() => {
            setSaved(true);
            if (step >= 0) setResumeStep(step);
            setStep(-1);
          }}
        >
          Save & exit
        </button>
      </header>
      {step < 0 ? (
        <main className="sj-entrance">
          <div className="sj-hero-copy">
            <p className="sj-hand">A little imagination changes everything.</p>
            <h1>
              THE
              <br />
              BRAND LAB.
            </h1>
            <svg className="sj-stroke" viewBox="0 0 500 30" aria-hidden="true">
              <path d="M3 21Q180-7 480 10L140 25 440 20" />
            </svg>
            <p>
              Discover your identity. Shape your vision.
              <br />
              See what your brand could become.
            </p>
            <button className="sj-primary" onClick={() => setStep(resumeStep)}>
              {saved || completed.length
                ? "Continue your story"
                : "Start your Brand Lab"}
              <span>↗</span>
            </button>
            <small>A complimentary creative discovery experience.</small>
          </div>
          <div className="sj-camera-scene">
            <div className="sj-camera-halo" />
            <img
              src="/brand-lab/camera.webp"
              alt="A cinema camera in warm studio light"
            />
            <div className="sj-contact-prints">
              <img src={photo(0)} alt="SALRAZA photography" />
              <img src={photo(4)} alt="SALRAZA photography" />
            </div>
            <span className="sj-hand">Your story deserves to be seen.</span>
          </div>
        </main>
      ) : (
        <>
          <div className="sj-progress">
            <div className="sj-progress-top">
              <span>
                0{chapter + 1} / {CHAPTERS[chapter]}
              </span>
              <span>
                {Math.round((completed.length / STEPS.length) * 100)}% explored
              </span>
            </div>
            <div className="sj-progress-track">
              <span
                style={{
                  transform: `scaleX(${completed.length / STEPS.length})`,
                }}
              />
            </div>
            <nav>
              {CHAPTERS.map((c, i) => (
                <button
                  key={c}
                  className={chapter === i ? "active" : ""}
                  onClick={() => setStep([0, 7, 9, 12, 13][i])}
                >
                  <span>{i + 1}</span>
                  {c}
                </button>
              ))}
            </nav>
          </div>
          <main className={`sj-stage sj-stage-${current}`} key={current}>
            <div className="sj-stage-heading">
              <p className="sj-hand">
                {chapter === 0
                  ? "The person behind the possibility"
                  : CHAPTERS[chapter]}
              </p>
              <h1>{titles[current]}</h1>
            </div>
            {step < 7 && (
              <div className="sj-question-layout">
                <div className="sj-question">
                  {field(
                    current as keyof BrandLabAnswers,
                    (
                      {
                        name: "What should we call you?",
                        brand: "Your brand or business name",
                        industry: "Search your profession or enter your own",
                        origin: "Where are you originally from?",
                        based: "Where are you based now?",
                        inspiration: "Tell us what inspired your business",
                        goals: "Your goals, dreams and ambitions",
                      } as Record<string, string>
                    )[current],
                    step > 4,
                  )}
                  <p className="sj-soft">
                    {step === 0
                      ? "Behind every iconic brand is a person with a point of view."
                      : `This is where ${a.brand || "your next chapter"} begins. No perfect answers needed.`}
                  </p>
                </div>
                <div className="sj-story-prop">
                  <div className="sj-notebook">
                    <span>
                      SALRAZA
                      <br />
                      FIELD NOTES
                    </span>
                    <strong>
                      {a.brand || "Everything starts\nwith an idea."}
                    </strong>
                    <small>{a.name || "Your story, in the making."}</small>
                  </div>
                  <div className="sj-pencil" />
                </div>
              </div>
            )}
            {current === "style" && (
              <div className="sj-style-grid">
                {STYLES.map((s, i) => (
                  <button
                    key={s}
                    onClick={() => p.update("direction", s)}
                    aria-pressed={a.direction === s}
                    className={`sj-style-tile sj-tile-${s.toLowerCase()}`}
                  >
                    <img
                      src={photo(i)}
                      alt={`${s} visual direction using SALRAZA photography`}
                    />
                    <span className="sj-style-sample">
                      {s === "Minimal"
                        ? "Less, but more."
                        : s === "Streetwear"
                          ? "OWN IT."
                          : s === "Luxury"
                            ? "The finer things."
                            : s}
                    </span>
                    <span className="sj-style-name">
                      {s}
                      <i>{a.direction === s ? "✓" : "+"}</i>
                    </span>
                  </button>
                ))}
              </div>
            )}
            {current === "typography" && (
              <div className="sj-type-playground">
                {[
                  "Bold",
                  "Handwritten",
                  "Streetwear",
                  "Minimal",
                  "Futuristic",
                  "Elegant",
                ].map((t) => (
                  <button
                    key={t}
                    className={`sj-font-${t.toLowerCase()}`}
                    aria-pressed={a.typography === t}
                    onClick={() => p.update("typography", t)}
                  >
                    <span>{a.brand || "Your Brand"}</span>
                    <small>{t}</small>
                  </button>
                ))}
              </div>
            )}
            {current === "colors" && (
              <div className="sj-color-screen">
                <div className="sj-lens">
                  <div className="sj-lens-rings" />
                  <svg
                    viewBox="0 0 400 400"
                    aria-label="Interactive eight-color aperture"
                  >
                    {COLORS.map((c, i) => (
                      <g key={c.name} transform={`rotate(${i * 45} 200 200)`}>
                        <path
                          d="M200 42A158 158 0 0 1 312 88L259 143Q229 120 200 121Z"
                          fill={shades[c.name] || c.hex}
                          className={a.colors.includes(c.name) ? "chosen" : ""}
                          role="button"
                          tabIndex={0}
                          aria-label={`Select ${c.name}`}
                          aria-pressed={a.colors.includes(c.name)}
                          onClick={() =>
                            p.update(
                              "colors",
                              a.colors.includes(c.name)
                                ? a.colors.filter((v) => v !== c.name)
                                : [...a.colors, c.name],
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              p.update(
                                "colors",
                                a.colors.includes(c.name)
                                  ? a.colors.filter((v) => v !== c.name)
                                  : [...a.colors, c.name],
                              );
                            }
                          }}
                        />
                      </g>
                    ))}
                  </svg>
                  <span className="sj-lens-center">
                    SALRAZA
                    <br />
                    <b>COLOR OPTICS</b>
                    <small>Choose your perspective</small>
                  </span>
                </div>
                <div className="sj-palette-controls">
                  <p className="sj-hand">A new perspective.</p>
                  <p>
                    Select the colors you gravitate toward. Then make each shade
                    your own.
                  </p>
                  <div className="sj-color-buttons">
                    {COLORS.map((c) => (
                      <button
                        key={c.name}
                        aria-pressed={a.colors.includes(c.name)}
                        onClick={() =>
                          p.update(
                            "colors",
                            a.colors.includes(c.name)
                              ? a.colors.filter((v) => v !== c.name)
                              : [...a.colors, c.name],
                          )
                        }
                      >
                        <i style={{ background: c.hex }} />
                        {c.name}
                      </button>
                    ))}
                  </div>
                  <div className="sj-shades">
                    {a.colors.map((name) => (
                      <label key={name}>
                        <input
                          type="color"
                          aria-label={`Refine ${name}`}
                          value={
                            shades[name] ||
                            COLORS.find((c) => c.name === name)!.hex
                          }
                          onChange={(e) =>
                            setShades((v) => ({ ...v, [name]: e.target.value }))
                          }
                        />
                        <span>
                          {name}
                          <small>
                            {shades[name] ||
                              COLORS.find((c) => c.name === name)!.hex}
                          </small>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {current === "symbols" && (
              <div className="sj-symbol-screen">
                <div className="sj-symbols">
                  {[
                    "Animals",
                    "Places",
                    "Textures",
                    "Numbers",
                    "Objects",
                    "Memories",
                  ].map((s, i) => (
                    <button
                      key={s}
                      onClick={() =>
                        p.update(
                          "symbols",
                          `${a.symbols}${a.symbols ? ", " : ""}${s}: `,
                        )
                      }
                    >
                      <img src={photo(i)} alt="" />
                      <span>{s}</span>
                    </button>
                  ))}
                </div>
                {field(
                  "symbols",
                  "Animals, symbols, places or textures that mean something to you",
                  true,
                )}
              </div>
            )}
            {current === "uploads" && (
              <div className="sj-inspiration">
                <label
                  className="sj-drop"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    p.addFiles(e.dataTransfer.files);
                  }}
                >
                  <span>+</span>
                  <strong>Leave a little inspiration on the table.</strong>
                  <small>
                    Choose or drop up to 6 JPG, PNG, WebP or HEIC images. 8 MB
                    each.
                  </small>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/heic"
                    onChange={(e) => p.addFiles(e.target.files)}
                  />
                </label>
                <div className="sj-polaroids">
                  {p.uploads.map((u, i) => (
                    <div key={u.preview}>
                      <img src={u.preview} alt={`Your inspiration ${i + 1}`} />
                      <input
                        aria-label={`Caption ${i + 1}`}
                        placeholder="What speaks to you?"
                        value={u.caption}
                        onChange={(e) => p.caption(i, e.target.value)}
                      />
                      <button onClick={() => p.removeUpload(i)}>Remove</button>
                    </div>
                  ))}
                </div>
                {field(
                  "social",
                  "An inspiration link or social profile (optional)",
                )}
              </div>
            )}
            {current === "future" && (
              <>
                <p className="sj-stage-intro">
                  Your choices, brought to life. Select an object to explore.
                </p>
                <FutureStudio answers={a} image={p.uploads[0]?.preview} />
                <div className="sj-live-controls">
                  <label>
                    Brand name
                    <input
                      value={a.brand}
                      onChange={(e) => p.update("brand", e.target.value)}
                    />
                  </label>
                  <label>
                    Typography
                    <select
                      value={a.typography}
                      onChange={(e) => p.update("typography", e.target.value)}
                    >
                      {[
                        "Bold",
                        "Handwritten",
                        "Streetwear",
                        "Minimal",
                        "Futuristic",
                        "Elegant",
                      ].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Direction
                    <select
                      value={a.direction}
                      onChange={(e) => p.update("direction", e.target.value)}
                    >
                      {STYLES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Primary color
                    <input
                      type="color"
                      aria-label="Studio primary color"
                      value={a.paletteHexes[0] || "#5a1c29"}
                      onChange={(e) =>
                        p.update("paletteHexes", [
                          e.target.value,
                          ...(a.paletteHexes.length ? a.paletteHexes.slice(1) : ["#d5a35b", "#e8d5b6"]),
                        ])
                      }
                    />
                  </label>
                </div>
                <p className="sj-soft">
                  Exploratory concepts imagined by SALRAZA. A starting point for
                  our creative conversation.
                </p>
              </>
            )}
            {current === "passport" && (
              <div className="sj-passport-layout">
                <div className="sj-passport-book">
                  <span>SALRAZA</span>
                  <svg viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r="39" />
                    <ellipse cx="50" cy="50" rx="18" ry="39" />
                    <path d="M11 50H89M20 27H80M20 73H80" />
                  </svg>
                  <strong>
                    CREATIVE
                    <br />
                    PASSPORT
                  </strong>
                  <small>{a.brand || "Your brand"}</small>
                </div>
                <div className="sj-passport-summary">
                  <h2>{a.brand}</h2>
                  <p>
                    {a.name} / {a.industry}
                  </p>
                  <dl>
                    <dt>Your story</dt>
                    <dd>{a.inspiration || "Ready to explore"}</dd>
                    <dt>Your direction</dt>
                    <dd>
                      {a.direction} / {a.typography}
                    </dd>
                    <dt>Your colors</dt>
                    <dd>{a.colors.join(", ")}</dd>
                    <dt>Your ambition</dt>
                    <dd>{a.goals || "A new chapter"}</dd>
                  </dl>
                  <div className="sj-services">
                    {SERVICES.map((s) => (
                      <button
                        key={s}
                        aria-pressed={a.services.includes(s)}
                        onClick={() =>
                          p.update(
                            "services",
                            a.services.includes(s)
                              ? a.services.filter((v) => v !== s)
                              : [...a.services, s],
                          )
                        }
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="sj-soft">
                    Ideas for your next chapter:{" "}
                    {ideaSuggestions(a.industry).slice(0, 3).join(", ")}.
                  </p>
                  <label className="sj-email">
                    Your email
                    <input
                      type="email"
                      value={a.email}
                      onChange={(e) => p.update("email", e.target.value)}
                    />
                  </label>
                  <div className="sj-passport-actions">
                    <button className="sj-primary" onClick={p.download}>
                      Download passport
                    </button>
                    <button
                      disabled={!p.available || p.submitting}
                      onClick={p.submit}
                    >
                      {p.submitting ? "Sending…" : "Let's grow together"}
                    </button>
                  </div>
                  {!p.available && (
                    <p className="sj-soft">
                      Explore and download your passport. Submissions are
                      temporarily unavailable.
                    </p>
                  )}
                  {p.sent && (
                    <p role="status">
                      Your vision is with SALRAZA.{" "}
                      <a href={p.privateLink}>View private passport</a>
                    </p>
                  )}
                </div>
              </div>
            )}
            {p.error && (
              <p role="alert" className="sj-error">
                {p.error}
              </p>
            )}
          </main>
          <footer className="sj-step-footer">
            <button onClick={() => setStep((v) => v - 1)}>← Back</button>
            <span>
              {step + 1} / {STEPS.length}{" "}
              <small>Your answers are saved on this device</small>
            </span>
            {step < STEPS.length - 1 && (
              <button className="sj-primary" onClick={next}>
                Continue <span>→</span>
              </button>
            )}
          </footer>
        </>
      )}
    </div>
  );
}
