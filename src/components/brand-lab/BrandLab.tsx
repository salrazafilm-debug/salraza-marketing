"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  COLORS,
  COLOR_ES,
  DIRECTIONS,
  DIRECTION_ES,
  EMPTY_ANSWERS,
  INDUSTRIES,
  INDUSTRIES_ES,
  IDEA_ES,
  SERVICES,
  SERVICE_ES,
  TYPE_STYLES,
  TYPE_ES,
  ideaSuggestions,
  type BrandLabAnswers,
} from "@/lib/brand-lab";
import "./brand-lab.css";

type Locale = "en" | "es";
type Chapter =
  | "welcome"
  | "story"
  | "identity"
  | "inspiration"
  | "future"
  | "passport"
  | "sent";
type Upload = { file: File; preview: string; caption: string };
const CHAPTERS: Chapter[] = [
  "welcome",
  "story",
  "identity",
  "inspiration",
  "future",
  "passport",
  "sent",
];
const COPY = {
  en: {
    enter: "Enter the Brand Lab",
    skip: "Skip introduction",
    back: "Back",
    next: "Continue",
    edit: "Edit",
    start: "Begin exploring",
    submit: "Send my vision to SALRAZA",
    save: "Your progress is saved on this device.",
    intro: [
      "Everything starts with an idea.",
      "Everyone has a story.",
      "Welcome to The Brand Lab.",
    ],
    chapters: [
      "The invitation",
      "Your story",
      "Your identity",
      "Visual inspiration",
      "The Future Studio",
      "Creative Passport",
    ],
    story: "Every iconic brand begins somewhere.",
    identity: "What does your world feel like?",
    inspiration: "Find the images that move you.",
    future: "A glimpse into your future.",
    passport: "Your creative passport.",
    concept:
      "Exploratory concept by SALRAZA. This is a direction to discuss, not a finished design.",
    required: "Add your name, brand, industry and email before sending.",
    failed:
      "We could not send your passport. Your answers are still here. Please try again.",
    unavailable:
      "Submissions are temporarily unavailable. You can still explore and download your passport.",
  },
  es: {
    enter: "Entrar al Brand Lab",
    skip: "Saltar introducción",
    back: "Atrás",
    next: "Continuar",
    edit: "Editar",
    start: "Comenzar",
    submit: "Enviar mi visión a SALRAZA",
    save: "Tu progreso se guarda en este dispositivo.",
    intro: [
      "Todo comienza con una idea.",
      "Todos tenemos una historia.",
      "Bienvenido a The Brand Lab.",
    ],
    chapters: [
      "La invitación",
      "Tu historia",
      "Tu identidad",
      "Inspiración visual",
      "El estudio del futuro",
      "Pasaporte creativo",
    ],
    story: "Toda marca icónica empieza en algún lugar.",
    identity: "¿Cómo se siente tu mundo?",
    inspiration: "Encuentra las imágenes que te inspiran.",
    future: "Un vistazo a tu futuro.",
    passport: "Tu pasaporte creativo.",
    concept:
      "Concepto exploratorio de SALRAZA. Es una dirección para conversar, no un diseño final.",
    required: "Agrega tu nombre, marca, industria y correo antes de enviar.",
    failed:
      "No pudimos enviar tu pasaporte. Tus respuestas siguen aquí. Inténtalo de nuevo.",
    unavailable:
      "Los envíos no están disponibles temporalmente. Puedes explorar y descargar tu pasaporte.",
  },
};

function textField(
  label: string,
  value: string,
  set: (value: string) => void,
  options?: {
    multiline?: boolean;
    required?: boolean;
    placeholder?: string;
    type?: string;
  },
) {
  return (
    <label className="bl-field">
      <span>
        {label}
        {options?.required ? " *" : ""}
      </span>
      {options?.multiline ? (
        <textarea
          value={value}
          onChange={(event) => set(event.target.value)}
          placeholder={options.placeholder}
          rows={3}
        />
      ) : (
        <input
          type={options?.type ?? "text"}
          value={value}
          onChange={(event) => set(event.target.value)}
          placeholder={options?.placeholder}
          required={options?.required}
        />
      )}
    </label>
  );
}

const BEYOND = [
  {
    title: "Establish",
    es: "Establecer",
    text: "Build a professional portfolio that shows the quality of your work.",
    esText:
      "Construye un portafolio profesional que muestre la calidad de tu trabajo.",
    image: "/portfolio/lady-marksmen-jerseys.jpg",
  },
  {
    title: "Connect",
    es: "Conectar",
    text: "Share your personal story through meaningful cinematic content.",
    esText: "Comparte tu historia con contenido cinematográfico significativo.",
    image: "/portfolio/crew-team-photo.jpg",
  },
  {
    title: "Create",
    es: "Crear",
    text: "Shape a recognizable identity across your website, social media and business.",
    esText:
      "Crea una identidad reconocible en tu sitio, redes sociales y negocio.",
    image: "/portfolio/catering-event.jpg",
  },
  {
    title: "Reach",
    es: "Llegar",
    text: "Bring more eyes to your work through intentional content and marketing.",
    esText:
      "Haz que más personas vean tu trabajo con contenido y marketing intencionales.",
    image: "/portfolio/stadium-lights.jpg",
  },
  {
    title: "Grow",
    es: "Crecer",
    text: "Explore new opportunities and imagine how far your brand could go.",
    esText:
      "Explora nuevas oportunidades e imagina hasta dónde puede llegar tu marca.",
    image: "/portfolio/marksmen-handshake.jpg",
  },
];

function BeyondBrand({ locale }: { locale: Locale }) {
  return (
    <div className="bl-beyond">
      <p className="bl-script">Beyond the Brand</p>
      <h2>
        {locale === "es"
          ? "DEJA QUE EL MUNDO VEA TU MUNDO."
          : "LET THE WORLD SEE YOUR WORLD."}
      </h2>
      <div>
        {BEYOND.map((item, index) => (
          <article key={item.title}>
            <img src={item.image} alt="SALRAZA portfolio" loading="lazy" />
            <div>
              <small>0{index + 1}</small>
              <h3>{locale === "es" ? item.es : item.title}</h3>
              <p>{locale === "es" ? item.esText : item.text}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function BrandLab() {
  const [locale, setLocale] = useState<Locale>("en");
  const [loaded, setLoaded] = useState(false);
  const [chapter, setChapter] = useState<Chapter>("welcome");
  const [introIndex, setIntroIndex] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [revealStep, setRevealStep] = useState(-1);
  const [deep, setDeep] = useState(false);
  const [answers, setAnswers] = useState<BrandLabAnswers>(EMPTY_ANSWERS);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [linkInput, setLinkInput] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [welcome, setWelcome] = useState("");
  const [welcomePhoto, setWelcomePhoto] = useState("");
  const [library, setLibrary] = useState<{ name: string; image: string }[]>([]);
  const [customVisuals, setCustomVisuals] = useState<
    { name: string; image: string }[]
  >([]);
  const [customQuestions, setCustomQuestions] = useState<string[]>([]);
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>(
    {},
  );
  const [submitting, setSubmitting] = useState(false);
  const [submissionsAvailable, setSubmissionsAvailable] = useState(false);
  const [privateLink, setPrivateLink] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const c = COPY[locale];
  const tr = (en: string, es: string) => (locale === "es" ? es : en);
  const index = CHAPTERS.indexOf(chapter);
  const palette = useMemo(
    () =>
      answers.colors.flatMap((name) => {
        const hex = COLORS.find((color) => color.name === name)?.hex;
        return hex ? [hex] : [];
      }),
    [answers.colors],
  );
  const primary = palette[0] ?? "#9f303e";
  const secondary = palette[1] ?? "#e4bc54";
  const brandName =
    answers.brand.trim() || (locale === "es" ? "TU MARCA" : "YOUR BRAND");
  const visuals = customVisuals.length
    ? customVisuals
    : library.length
      ? library
      : DIRECTIONS;
  const previewImage =
    uploads[0]?.preview ||
    visuals.find((item) => item.name === answers.direction)?.image ||
    visuals[0].image;
  const industryValue = answers.industry.toLowerCase();
  const previewKind =
    industryValue.includes("tattoo") || industryValue.includes("tatu")
      ? "tattoo"
      : industryValue.includes("sport") || industryValue.includes("deport")
        ? "sports"
        : industryValue.includes("contract") ||
            industryValue.includes("contrat")
          ? "contractor"
          : industryValue.includes("restaurant")
            ? "restaurant"
            : "general";
  const application =
    previewKind === "tattoo"
      ? "Studio collection"
      : previewKind === "sports"
        ? "Game day"
        : previewKind === "contractor"
          ? "Built to last"
          : previewKind === "restaurant"
            ? "From our table"
            : "The next chapter";

  useEffect(() => {
    try {
      const saved = localStorage.getItem("salraza-brand-lab-v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.answers && typeof parsed.answers === "object")
          queueMicrotask(() =>
            setAnswers({ ...EMPTY_ANSWERS, ...parsed.answers }),
          );
        if (parsed.locale === "es") queueMicrotask(() => setLocale("es"));
      }
    } catch {
      /* A corrupt local draft does not block a new visit. */
    }
    const code = new URLSearchParams(window.location.search).get("invite");
    fetch("/api/brand-lab/assets")
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data.assets))
          setLibrary(
            data.assets
              .filter(
                (item: {
                  category?: string;
                  title?: string;
                  image_url?: string;
                }) =>
                  item.category === "aesthetic" && item.title && item.image_url,
              )
              .map((item: { title: string; image_url: string }) => ({
                name: item.title,
                image: item.image_url,
              })),
          );
      })
      .catch(() => {});
    fetch("/api/brand-lab/status")
      .then((response) => response.json())
      .then((data) =>
        setSubmissionsAvailable(Boolean(data.submissionsAvailable)),
      )
      .catch(() => {});
    if (code) {
      queueMicrotask(() => setInviteCode(code));
      fetch(`/api/brand-lab/invitation?code=${encodeURIComponent(code)}`)
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (!data) return;
          setAnswers((current) => ({
            ...current,
            name: data.name ?? current.name,
            brand: data.brand ?? current.brand,
          }));
          setWelcome(data.welcome ?? "");
          setWelcomePhoto(data.photo ?? "");
          setCustomQuestions(
            Array.isArray(data.questions) ? data.questions : [],
          );
          if (Array.isArray(data.visualOptions))
            setCustomVisuals(
              data.visualOptions.filter(
                (item: { name?: string; image?: string }) =>
                  item?.name && item?.image,
              ),
            );
        })
        .catch(() => {});
    }
    queueMicrotask(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded)
      localStorage.setItem(
        "salraza-brand-lab-v1",
        JSON.stringify({ answers, locale }),
      );
  }, [answers, locale, loaded]);
  useEffect(() => {
    if (chapter !== "welcome" || introDone) return;
    if (introIndex >= 2) {
      const id = window.setTimeout(() => setIntroDone(true), 1500);
      return () => clearTimeout(id);
    }
    const id = window.setTimeout(
      () => setIntroIndex((value) => value + 1),
      1700,
    );
    return () => clearTimeout(id);
  }, [chapter, introDone, introIndex]);
  useEffect(() => {
    if (revealStep < 0) return;
    const id = window.setTimeout(
      () => setRevealStep((step) => (step >= 4 ? -1 : step + 1)),
      1200,
    );
    return () => clearTimeout(id);
  }, [revealStep]);

  function update<K extends keyof BrandLabAnswers>(
    key: K,
    value: BrandLabAnswers[K],
  ) {
    setAnswers((current) => ({ ...current, [key]: value }));
  }
  function toggle(key: "colors" | "services", value: string) {
    update(
      key,
      answers[key].includes(value)
        ? answers[key].filter((item) => item !== value)
        : [...answers[key], value],
    );
  }
  function go(next: Chapter) {
    setError("");
    if (
      next === "future" &&
      chapter !== "future" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      setRevealStep(0);
    else setRevealStep(-1);
    setChapter(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function addFiles(list: FileList | null) {
    if (!list) return;
    const valid = [...list]
      .filter(
        (file) =>
          ["image/jpeg", "image/png", "image/webp", "image/heic"].includes(
            file.type,
          ) && file.size <= 8_000_000,
      )
      .slice(0, Math.max(0, 6 - uploads.length));
    if (valid.length !== list.length)
      setError(
        locale === "es"
          ? "Usa hasta 6 imágenes JPG, PNG, WebP o HEIC de 8 MB o menos."
          : "Use up to 6 JPG, PNG, WebP or HEIC images, each 8 MB or smaller.",
      );
    setUploads((current) => [
      ...current,
      ...valid.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        caption: "",
      })),
    ]);
  }
  function removeUpload(index: number) {
    URL.revokeObjectURL(uploads[index].preview);
    setUploads((current) =>
      current.filter((_, position) => position !== index),
    );
  }
  function downloadPassport() {
    const content = `SALRAZA — Creative Passport\n\n${Object.entries(answers)
      .map(
        ([key, value]) =>
          `${key}: ${Array.isArray(value) ? value.join(", ") : value}`,
      )
      .join("\n")}\n\nExploratory creative profile by SALRAZA.`;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([content], { type: "text/plain" }),
    );
    link.download = "salraza-creative-passport.txt";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  async function submit() {
    if (!submissionsAvailable) {
      setError(c.unavailable);
      return;
    }
    if (
      !answers.name.trim() ||
      !answers.brand.trim() ||
      !answers.industry.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers.email)
    ) {
      setError(c.required);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const form = new FormData();
      form.set("answers", JSON.stringify(answers));
      form.set("customAnswers", JSON.stringify(customAnswers));
      form.set("inviteCode", inviteCode);
      form.set("website", website);
      for (const upload of uploads) {
        const prepared = await fetch("/api/brand-lab/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: upload.file.name,
            type: upload.file.type,
            size: upload.file.size,
          }),
        });
        if (!prepared.ok) throw new Error("Could not prepare upload");
        const { signedUrl, ticket } = await prepared.json();
        const body = new FormData();
        body.append("cacheControl", "3600");
        body.append("", upload.file);
        const uploaded = await fetch(signedUrl, {
          method: "PUT",
          headers: { "x-upsert": "false" },
          body,
        });
        if (!uploaded.ok) throw new Error("Could not upload image");
        form.append("tickets", ticket);
        form.append("captions", upload.caption);
      }
      const response = await fetch("/api/brand-lab/submit", {
        method: "POST",
        body: form,
      });
      if (!response.ok) throw new Error("submit failed");
      const result = await response.json();
      setPrivateLink(result.privateLink || "");
      setEmailSent(Boolean(result.emailSent));
      localStorage.removeItem("salraza-brand-lab-v1");
      go("sent");
    } catch {
      setError(c.failed);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="brand-lab"
      data-mode="dark"
      style={
        {
          "--bl-primary": primary,
          "--bl-secondary": secondary,
        } as React.CSSProperties
      }
    >
      {revealStep >= 0 && (
        <div
          className="bl-reveal"
          role="dialog"
          aria-label="A glimpse into your future"
        >
          <div className="bl-reveal-frame">
            <span>SALRAZA / The Brand Lab</span>
            <button onClick={() => setRevealStep(-1)}>{c.skip}</button>
          </div>
          <div className="bl-reveal-content" key={revealStep}>
            {revealStep === 0 ? (
              <h2>
                {tr("IT STARTED WITH AN IDEA.", "TODO EMPEZÓ CON UNA IDEA.")}
              </h2>
            ) : revealStep === 1 ? (
              <h2 className={`bl-type-${answers.typography.toLowerCase()}`}>
                {brandName}
              </h2>
            ) : revealStep === 2 ? (
              <>
                <div className="bl-reveal-palette">
                  {[primary, secondary].map((hex) => (
                    <span key={hex} style={{ background: hex }} />
                  ))}
                </div>
                <h2>
                  {tr("YOUR WORLD, IN MOTION.", "TU MUNDO EN MOVIMIENTO.")}
                </h2>
              </>
            ) : revealStep === 3 ? (
              <h2>
                {tr(
                  "IMAGINE HOW FAR YOU COULD GO.",
                  "IMAGINA HASTA DÓNDE PUEDES LLEGAR.",
                )}
              </h2>
            ) : (
              <h2>
                YOU IMAGINE IT.
                <br />
                <em>{tr("WE MAKE IT HAPPEN.", "LO HACEMOS REALIDAD.")}</em>
              </h2>
            )}
          </div>
          <div className="bl-reveal-footer">
            A creative exploration by SALRAZA
          </div>
        </div>
      )}
      <header className="bl-header">
        <Link href="/" aria-label="SALRAZA home" className="bl-wordmark">
          SALRAZA
        </Link>
        <span className="bl-header-title">The Brand Lab</span>
        <div className="bl-header-actions">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "es" : "en")}
            aria-label="Change language"
          >
            {locale === "en" ? "Español" : "English"}
          </button>
          <Link href="/">{tr("Exit", "Salir")}</Link>
        </div>
      </header>
      {chapter !== "welcome" && chapter !== "sent" && (
        <div className="bl-progress" aria-label={`Chapter ${index} of 5`}>
          <div style={{ transform: `scaleX(${index / 5})` }} />
        </div>
      )}
      {chapter === "welcome" && (
        <main
          className="bl-welcome"
          style={
            welcomePhoto
              ? {
                  backgroundImage: `linear-gradient(90deg, rgba(13,9,10,.96), rgba(13,9,10,.6)), url(${welcomePhoto})`,
                }
              : undefined
          }
        >
          <div className="bl-frame">
            <span>01 / SALRAZA</span>
            <span>{tr("Creative discovery", "Descubrimiento creativo")}</span>
          </div>
          <div className="bl-welcome-content">
            <p className="bl-script">
              {tr(
                "Every brand can be iconic.",
                "Cada marca puede ser icónica.",
              )}
            </p>
            <h1>
              {introDone ? (
                <>
                  {tr("LET THE WORLD", "DEJA QUE EL MUNDO")}
                  <br />
                  <em>{tr("SEE YOUR WORLD.", "VEA TU MUNDO.")}</em>
                </>
              ) : (
                c.intro[introIndex]
              )}
            </h1>
            <p>
              {welcome ||
                (locale === "es"
                  ? "Un espacio para descubrir tu historia, explorar ideas y ver lo que tu marca podría llegar a ser."
                  : "A space to discover your story, explore ideas, and see what your brand could become.")}
            </p>
            <div className="bl-actions">
              <button
                className="bl-primary"
                onClick={() => {
                  setIntroDone(true);
                  go("story");
                }}
              >
                {c.start}
              </button>
              {!introDone && (
                <button className="bl-quiet" onClick={() => setIntroDone(true)}>
                  {c.skip}
                </button>
              )}
            </div>
          </div>
          <div className="bl-frame bl-frame-bottom">
            <span>{tr("Imagine it", "Imagínalo")}</span>
            <span>{tr("Make it happen", "Hazlo realidad")}</span>
          </div>
        </main>
      )}
      {chapter !== "welcome" && chapter !== "sent" && (
        <div className="bl-shell">
          <aside className="bl-chapters" aria-label="Brand Lab chapters">
            <p>SALRAZA Studio</p>
            {CHAPTERS.slice(1, 6).map((item, position) => (
              <button
                key={item}
                className={chapter === item ? "active" : ""}
                onClick={() => go(item)}
              >
                <span>0{position + 1}</span>
                {c.chapters[position + 1]}
              </button>
            ))}
            <small>{c.save}</small>
          </aside>
          <main className="bl-main">
            {chapter === "story" && (
              <section>
                <p className="bl-script">{tr("The notebook", "El cuaderno")}</p>
                <h1>{c.story}</h1>
                <p className="bl-lead">
                  {tr(
                    "Tell us who you are and what you are building. There are no perfect answers.",
                    "Cuéntanos quién eres y qué estás creando. No hay respuestas perfectas.",
                  )}
                </p>
                <div className="bl-form-grid">
                  {textField(
                    locale === "es" ? "Tu nombre" : "Your name",
                    answers.name,
                    (value) => update("name", value),
                    { required: true },
                  )}
                  {textField(
                    locale === "es"
                      ? "Nombre de tu marca"
                      : "Brand or business name",
                    answers.brand,
                    (value) => update("brand", value),
                    { required: true },
                  )}
                  <label className="bl-field">
                    <span>
                      {locale === "es"
                        ? "Profesión o industria"
                        : "Profession or industry"}{" "}
                      *
                    </span>
                    <input
                      list="bl-industries"
                      value={answers.industry}
                      onChange={(event) =>
                        update("industry", event.target.value)
                      }
                      placeholder="Search or enter your own"
                    />
                    <datalist id="bl-industries">
                      {(locale === "es" ? INDUSTRIES_ES : INDUSTRIES).map(
                        (item) => (
                          <option key={item} value={item} />
                        ),
                      )}
                    </datalist>
                  </label>
                  {textField(
                    tr("Current business stage", "Etapa actual del negocio"),
                    answers.stage,
                    (value) => update("stage", value),
                    { placeholder: "An idea, starting out, growing…" },
                  )}
                  {textField(
                    tr(
                      "Where are you originally from?",
                      "¿De dónde eres originalmente?",
                    ),
                    answers.origin,
                    (value) => update("origin", value),
                  )}
                  {textField(
                    tr("Where are you based now?", "¿Dónde vives ahora?"),
                    answers.based,
                    (value) => update("based", value),
                  )}
                  <div className="bl-wide">
                    {textField(
                      tr("What is your story?", "¿Cuál es tu historia?"),
                      answers.story,
                      (value) => update("story", value),
                      {
                        multiline: true,
                        placeholder:
                          "The person, the place, the turning point…",
                      },
                    )}
                  </div>
                  <div className="bl-wide">
                    {textField(
                      tr(
                        "What inspired you to start?",
                        "¿Qué te inspiró a empezar?",
                      ),
                      answers.inspiration,
                      (value) => update("inspiration", value),
                      { multiline: true },
                    )}
                  </div>
                </div>
                {customQuestions.map((question) => (
                  <div key={question}>
                    {textField(
                      question,
                      customAnswers[question] ?? "",
                      (value) =>
                        setCustomAnswers((current) => ({
                          ...current,
                          [question]: value,
                        })),
                    )}
                  </div>
                ))}
                {previewKind !== "general" && (
                  <div className="bl-industry-question">
                    {textField(
                      previewKind === "tattoo"
                        ? tr(
                            "What makes your art or studio unmistakably yours?",
                            "¿Qué hace único a tu arte o estudio?",
                          )
                        : previewKind === "contractor"
                          ? tr(
                              "Which services and neighborhoods are central to your work?",
                              "¿Qué servicios y zonas son centrales para tu trabajo?",
                            )
                          : previewKind === "sports"
                            ? tr(
                                "Who is the community behind your team?",
                                "¿Quién forma la comunidad de tu equipo?",
                              )
                            : tr(
                                "What should guests remember about their visit?",
                                "¿Qué deberían recordar tus clientes de su visita?",
                              ),
                      answers.difference,
                      (value) => update("difference", value),
                      { multiline: true },
                    )}
                  </div>
                )}
                <div className="bl-actions">
                  <button className="bl-primary" onClick={() => go("identity")}>
                    {c.next}
                  </button>
                </div>
              </section>
            )}
            {chapter === "identity" && (
              <section>
                <p className="bl-script">
                  {tr("The color lens", "La lente de color")}
                </p>
                <h1>{c.identity}</h1>
                <p className="bl-lead">
                  {tr(
                    "Choose more than one color. Watch your future concepts change as you explore.",
                    "Elige varios colores. Mira cómo cambian tus conceptos mientras exploras.",
                  )}
                </p>
                <div className="bl-identity-layout">
                  <div className="bl-lens" aria-label="Color lens">
                    <div className="bl-lens-core">
                      {answers.colors.length
                        ? answers.colors.join(" / ")
                        : "YOUR PALETTE"}
                    </div>
                    {COLORS.map((color, position) => (
                      <button
                        key={color.name}
                        className={
                          answers.colors.includes(color.name) ? "selected" : ""
                        }
                        style={
                          {
                            "--swatch": color.hex,
                            "--angle": `${position * 45}deg`,
                          } as React.CSSProperties
                        }
                        onClick={() => toggle("colors", color.name)}
                        aria-pressed={answers.colors.includes(color.name)}
                        aria-label={`${tr("Select", "Seleccionar")} ${locale === "es" ? COLOR_ES[color.name] : color.name}`}
                      >
                        <span />
                      </button>
                    ))}
                  </div>
                  <div className="bl-identity-options">
                    <div className="bl-swatches">
                      {COLORS.map((color) => (
                        <button
                          key={color.name}
                          onClick={() => toggle("colors", color.name)}
                          aria-pressed={answers.colors.includes(color.name)}
                        >
                          <i style={{ background: color.hex }} />
                          {locale === "es" ? COLOR_ES[color.name] : color.name}
                        </button>
                      ))}
                    </div>
                    <div className="bl-palette">
                      {(palette.length ? palette : [primary, secondary]).map(
                        (hex, position) => (
                          <span
                            key={`${hex}-${position}`}
                            style={{ background: hex }}
                          />
                        ),
                      )}
                    </div>
                  </div>
                </div>
                <h2>{tr("Typography playground", "Explora la tipografía")}</h2>
                <p className="bl-lead">
                  {tr(
                    "See your brand name in a different voice.",
                    "Mira el nombre de tu marca con otra voz.",
                  )}
                </p>
                <div className="bl-type-grid">
                  {TYPE_STYLES.map((style) => (
                    <button
                      key={style}
                      className={answers.typography === style ? "selected" : ""}
                      onClick={() => update("typography", style)}
                      aria-pressed={answers.typography === style}
                    >
                      <span
                        className={`bl-type bl-type-${style.toLowerCase()}`}
                      >
                        {brandName}
                      </span>
                      <small>{locale === "es" ? TYPE_ES[style] : style}</small>
                    </button>
                  ))}
                </div>
                <div className="bl-form-grid">
                  <div className="bl-wide">
                    {textField(
                      tr(
                        "What values or traits describe your brand?",
                        "¿Qué valores describen tu marca?",
                      ),
                      answers.personality,
                      (value) => update("personality", value),
                      { placeholder: "Bold, welcoming, meticulous…" },
                    )}
                  </div>
                  <div className="bl-wide">
                    {textField(
                      tr(
                        "Any meaningful symbols, animals, objects or numbers?",
                        "¿Hay símbolos, animales, objetos o números importantes para ti?",
                      ),
                      answers.symbols,
                      (value) => update("symbols", value),
                    )}
                  </div>
                </div>
                <div className="bl-actions">
                  <button className="bl-quiet" onClick={() => go("story")}>
                    {c.back}
                  </button>
                  <button
                    className="bl-primary"
                    onClick={() => go("inspiration")}
                  >
                    {c.next}
                  </button>
                </div>
              </section>
            )}
            {chapter === "inspiration" && (
              <section>
                <p className="bl-script">
                  {tr("The contact sheet", "La hoja de contactos")}
                </p>
                <h1>{c.inspiration}</h1>
                <p className="bl-lead">
                  {tr(
                    "These frames come from SALRAZA’s portfolio. Choose the feeling, not just the subject.",
                    "Estas imágenes vienen del portafolio de SALRAZA. Elige la sensación, no solo el tema.",
                  )}
                </p>
                <div className="bl-contact-sheet">
                  {visuals.map((direction) => (
                    <button
                      key={direction.name}
                      className={
                        answers.direction === direction.name ? "selected" : ""
                      }
                      onClick={() => update("direction", direction.name)}
                      aria-pressed={answers.direction === direction.name}
                    >
                      <img src={direction.image} alt="" loading="lazy" />
                      <span>
                        {locale === "es"
                          ? DIRECTION_ES[direction.name] || direction.name
                          : direction.name}
                      </span>
                    </button>
                  ))}
                </div>
                <h2>{tr("Your own inspiration", "Tu propia inspiración")}</h2>
                <p className="bl-lead">
                  {tr(
                    "Bring photographs, logos, screenshots or mood boards. Your files stay private.",
                    "Comparte fotos, logos, capturas o tableros de inspiración. Tus archivos son privados.",
                  )}
                </p>
                <div
                  className="bl-drop"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    addFiles(event.dataTransfer.files);
                  }}
                >
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic"
                    multiple
                    onChange={(event) => {
                      addFiles(event.target.files);
                      event.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                  >
                    {tr("Choose images", "Elegir imágenes")}
                  </button>
                  <span>
                    {tr(
                      "or drop them here · up to 6 images, 8 MB each",
                      "o arrástralas aquí · hasta 6 imágenes de 8 MB cada una",
                    )}
                  </span>
                </div>
                {uploads.length > 0 && (
                  <div className="bl-upload-list">
                    {uploads.map((upload, position) => (
                      <div key={upload.preview}>
                        <img
                          src={upload.preview}
                          alt={`Inspiration ${position + 1}`}
                        />
                        <input
                          value={upload.caption}
                          onChange={(event) =>
                            setUploads((current) =>
                              current.map((item, i) =>
                                i === position
                                  ? { ...item, caption: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          placeholder="What do you like about this?"
                          aria-label={`Caption for image ${position + 1}`}
                        />
                        <div>
                          <button
                            onClick={() =>
                              setUploads((current) => {
                                if (position === 0) return current;
                                const copy = [...current];
                                [copy[position - 1], copy[position]] = [
                                  copy[position],
                                  copy[position - 1],
                                ];
                                return copy;
                              })
                            }
                            disabled={position === 0}
                          >
                            {tr("Move earlier", "Mover antes")}
                          </button>
                          <button onClick={() => removeUpload(position)}>
                            {tr("Remove", "Eliminar")}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="bl-link-entry">
                  <input
                    type="url"
                    value={linkInput}
                    onChange={(event) => setLinkInput(event.target.value)}
                    placeholder="Instagram, Pinterest, TikTok or website URL"
                    aria-label="Inspiration URL"
                  />
                  <button
                    onClick={() => {
                      try {
                        const url = new URL(linkInput);
                        if (!["http:", "https:"].includes(url.protocol)) return;
                        update("links", [...answers.links, url.toString()]);
                        setLinkInput("");
                      } catch {
                        setError("Enter a valid link.");
                      }
                    }}
                  >
                    {tr("Add link", "Agregar enlace")}
                  </button>
                </div>
                {answers.links.map((link, position) => (
                  <div className="bl-saved-link" key={`${link}-${position}`}>
                    <span>{link}</span>
                    <button
                      onClick={() =>
                        update(
                          "links",
                          answers.links.filter((_, i) => i !== position),
                        )
                      }
                    >
                      {tr("Remove", "Eliminar")}
                    </button>
                  </div>
                ))}
                <div className="bl-actions">
                  <button className="bl-quiet" onClick={() => go("identity")}>
                    {c.back}
                  </button>
                  <button className="bl-primary" onClick={() => go("future")}>
                    {c.next}
                  </button>
                </div>
              </section>
            )}
            {chapter === "future" && (
              <section>
                <p className="bl-script">
                  {tr("The Future Studio", "El estudio del futuro")}
                </p>
                <h1>{c.future}</h1>
                <p className="bl-lead">
                  {tr(
                    "Built from your choices, these are possibilities for a creative conversation.",
                    "A partir de tus elecciones, estas son posibilidades para conversar.",
                  )}
                </p>
                <div className={`bl-preview bl-preview-${previewKind}`}>
                  <div className="bl-preview-hero">
                    <div>
                      <small>
                        {tr(
                          "A creative exploration by SALRAZA",
                          "Una exploración creativa de SALRAZA",
                        )}
                      </small>
                      <h2
                        className={`bl-type-${answers.typography.toLowerCase()}`}
                      >
                        {brandName}
                      </h2>
                      <p>
                        {answers.personality ||
                          "Your story, seen in a new light."}
                      </p>
                      <span>{answers.industry || "Your world"}</span>
                    </div>
                    <div className="bl-preview-photo">
                      <img
                        src={previewImage}
                        alt="SALRAZA portfolio showing a possible visual direction"
                      />
                    </div>
                  </div>
                  <div className="bl-preview-below">
                    <div className="bl-preview-mobile">
                      <div className="bl-mobile-notch" />
                      <img src={previewImage} alt="" />
                      <strong>{brandName}</strong>
                    </div>
                    <div className="bl-preview-poster">
                      <small>{application.toUpperCase()}</small>
                      <strong>{brandName}</strong>
                      <span>{answers.goals || "A story worth seeing."}</span>
                    </div>
                    <div className="bl-preview-card">
                      <small>
                        {tr("Brand identity", "Identidad de marca")}
                      </small>
                      <strong>{brandName.slice(0, 1).toUpperCase()}</strong>
                      <span>{brandName}</span>
                    </div>
                  </div>
                  <div className="bl-preview-extra">
                    <div className="bl-business-card">
                      <span>
                        {tr("Business card", "Tarjeta de presentación")}
                      </span>
                      <strong>{brandName}</strong>
                      <small>
                        {answers.name || tr("Your name", "Tu nombre")}
                      </small>
                    </div>
                    <div className="bl-social-preview">
                      <img src={previewImage} alt="" />
                      <div>
                        <small>{tr("Social campaign", "Campaña social")}</small>
                        <strong>{brandName}</strong>
                      </div>
                    </div>
                    <div className="bl-industry-preview">
                      <small>
                        {answers.industry ||
                          tr("Your industry", "Tu industria")}
                      </small>
                      <strong>{application}</strong>
                      <span>
                        {previewKind === "sports"
                          ? tr("Player series", "Serie de atletas")
                          : previewKind === "contractor"
                            ? tr("Field identity", "Identidad en el trabajo")
                            : previewKind === "restaurant"
                              ? tr("Packaging concept", "Concepto de empaque")
                              : previewKind === "tattoo"
                                ? tr(
                                    "Studio merchandise",
                                    "Productos del estudio",
                                  )
                                : tr(
                                    "Signature application",
                                    "Aplicación de marca",
                                  )}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="bl-concept">{c.concept}</p>
                <h2>
                  {tr(
                    "The Creative Idea Machine",
                    "Máquina de ideas creativas",
                  )}
                </h2>
                <div className="bl-ideas">
                  {ideaSuggestions(answers.industry).map((idea) => (
                    <button
                      key={idea}
                      onClick={() =>
                        update(
                          "ideas",
                          answers.ideas.includes(idea)
                            ? answers.ideas.replace(idea, "").trim()
                            : `${answers.ideas}${answers.ideas ? ", " : ""}${idea}`,
                        )
                      }
                      aria-pressed={answers.ideas.includes(idea)}
                    >
                      {locale === "es" ? IDEA_ES[idea] || idea : idea}
                    </button>
                  ))}
                </div>
                <div className="bl-form-grid">
                  <div className="bl-wide">
                    {textField(
                      tr(
                        "What do you hope to achieve?",
                        "¿Qué esperas lograr?",
                      ),
                      answers.goals,
                      (value) => update("goals", value),
                      { multiline: true },
                    )}
                  </div>
                  <div className="bl-wide">
                    {textField(
                      tr("Your own creative ideas", "Tus ideas creativas"),
                      answers.ideas,
                      (value) => update("ideas", value),
                      { multiline: true },
                    )}
                  </div>
                </div>
                <BeyondBrand locale={locale} />
                <h2>
                  {tr(
                    "What could we make together?",
                    "¿Qué podríamos crear juntos?",
                  )}
                </h2>
                <div className="bl-choice-row">
                  {SERVICES.map((service) => (
                    <button
                      key={service}
                      onClick={() => toggle("services", service)}
                      aria-pressed={answers.services.includes(service)}
                    >
                      {locale === "es" ? SERVICE_ES[service] : service}
                    </button>
                  ))}
                </div>
                <div className="bl-actions">
                  <button
                    className="bl-quiet"
                    onClick={() => go("inspiration")}
                  >
                    {c.back}
                  </button>
                  <button className="bl-primary" onClick={() => go("passport")}>
                    {c.next}
                  </button>
                </div>
              </section>
            )}
            {chapter === "passport" && (
              <section>
                <p className="bl-script">
                  {tr("The final frame", "El cuadro final")}
                </p>
                <h1>{c.passport}</h1>
                <p className="bl-lead">
                  {tr(
                    "Review your world before you share it with SALRAZA.",
                    "Revisa tu mundo antes de compartirlo con SALRAZA.",
                  )}
                </p>
                <div className="bl-passport">
                  <div className="bl-passport-cover">
                    <span>SALRAZA / Brand Lab</span>
                    <strong>{brandName}</strong>
                    <small>
                      {tr(
                        "Your vision. Our craft.",
                        "Tu visión. Nuestro arte.",
                      )}
                    </small>
                  </div>
                  <div className="bl-passport-details">
                    <dl>
                      <dt>{tr("Story", "Historia")}</dt>
                      <dd>{answers.story || "A story waiting to be told."}</dd>
                      <dt>{tr("Industry", "Industria")}</dt>
                      <dd>{answers.industry || "—"}</dd>
                      <dt>{tr("Identity", "Identidad")}</dt>
                      <dd>
                        {answers.personality || "—"} · {answers.typography}
                      </dd>
                      <dt>{tr("Palette", "Paleta")}</dt>
                      <dd>
                        {answers.colors.join(", ") || "Open to exploration"}
                      </dd>
                      <dt>{tr("Visual direction", "Dirección visual")}</dt>
                      <dd>{answers.direction || "Open to exploration"}</dd>
                      <dt>{tr("Goals", "Metas")}</dt>
                      <dd>{answers.goals || "—"}</dd>
                      <dt>{tr("Ideas", "Ideas")}</dt>
                      <dd>{answers.ideas || "—"}</dd>
                      <dt>{tr("Services", "Servicios")}</dt>
                      <dd>
                        {answers.services.join(", ") || "Open to conversation"}
                      </dd>
                    </dl>
                  </div>
                </div>
                <div className="bl-edit-links">
                  <button onClick={() => go("story")}>
                    {tr("Edit story", "Editar historia")}
                  </button>
                  <button onClick={() => go("identity")}>
                    {tr("Edit identity", "Editar identidad")}
                  </button>
                  <button onClick={() => go("inspiration")}>
                    {tr("Edit inspiration", "Editar inspiración")}
                  </button>
                  <button onClick={() => go("future")}>
                    {tr("Edit future", "Editar futuro")}
                  </button>
                  <button onClick={downloadPassport}>
                    {tr("Download passport", "Descargar pasaporte")}
                  </button>
                </div>
                <button
                  className="bl-deep-toggle"
                  onClick={() => setDeep(!deep)}
                  aria-expanded={deep}
                >
                  {deep
                    ? "Close deeper exploration"
                    : "Go deeper: a few more creative questions"}
                </button>
                {deep && (
                  <div className="bl-form-grid bl-deep">
                    <div className="bl-wide">
                      {textField(
                        tr(
                          "Who is your ideal customer?",
                          "¿Quién es tu cliente ideal?",
                        ),
                        answers.idealCustomer,
                        (value) => update("idealCustomer", value),
                      )}
                    </div>
                    <div className="bl-wide">
                      {textField(
                        tr(
                          "What makes your business different?",
                          "¿Qué hace diferente a tu negocio?",
                        ),
                        answers.difference,
                        (value) => update("difference", value),
                      )}
                    </div>
                    <div className="bl-wide">
                      {textField(
                        tr(
                          "What should customers feel?",
                          "¿Qué deberían sentir tus clientes?",
                        ),
                        answers.customerFeeling,
                        (value) => update("customerFeeling", value),
                      )}
                    </div>
                    <div className="bl-wide">
                      {textField(
                        tr(
                          "What do you dislike visually?",
                          "¿Qué no te gusta visualmente?",
                        ),
                        answers.visualDislikes,
                        (value) => update("visualDislikes", value),
                      )}
                    </div>
                    {textField(
                      tr(
                        "Photography preferences",
                        "Preferencias de fotografía",
                      ),
                      answers.photoPreferences,
                      (value) => update("photoPreferences", value),
                    )}
                    {textField(
                      tr("Video preferences", "Preferencias de video"),
                      answers.videoPreferences,
                      (value) => update("videoPreferences", value),
                    )}
                    {textField(
                      tr(
                        "Comfort appearing on camera",
                        "Comodidad frente a la cámara",
                      ),
                      answers.cameraComfort,
                      (value) => update("cameraComfort", value),
                    )}
                    {textField(
                      tr("Additional notes", "Notas adicionales"),
                      answers.notes,
                      (value) => update("notes", value),
                      { multiline: true },
                    )}
                  </div>
                )}
                <div className="bl-close">
                  <h2>
                    {tr(
                      "LET THE WORLD SEE YOUR WORLD.",
                      "DEJA QUE EL MUNDO VEA TU MUNDO.",
                    )}
                  </h2>
                  <p>
                    {tr(
                      "What you’ve experienced today is only a glimpse of what your brand could become.",
                      "Lo que viviste hoy es solo un vistazo de lo que tu marca podría llegar a ser.",
                    )}
                  </p>
                  <p>
                    {tr(
                      "Through professional photography, cinematography, design and creative marketing, we can help you establish your portfolio, share your story, build a recognizable brand and get more eyes on your work.",
                      "Con fotografía profesional, cinematografía, diseño y marketing creativo, podemos ayudarte a crear tu portafolio, compartir tu historia, construir una marca reconocible y dar a conocer tu trabajo.",
                    )}
                  </p>
                  <p>
                    {tr(
                      "Imagine how far you could go with a creative team that believes in your vision.",
                      "Imagina hasta dónde podrías llegar con un equipo creativo que cree en tu visión.",
                    )}
                  </p>
                  <strong>
                    {tr(
                      "YOU IMAGINE IT. WE MAKE IT HAPPEN.",
                      "TÚ LO IMAGINAS. NOSOTROS LO HACEMOS REALIDAD.",
                    )}
                  </strong>
                  <span>
                    {tr(
                      "SALRAZA · EVERY BRAND CAN BE ICONIC.",
                      "SALRAZA · CADA MARCA PUEDE SER ICÓNICA.",
                    )}
                  </span>
                </div>
                <div className="bl-contact">
                  <label className="bl-honeypot" aria-hidden="true">
                    Website
                    <input
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(event) => setWebsite(event.target.value)}
                    />
                  </label>
                  <h2>{tr("LET’S GROW TOGETHER.", "CREZCAMOS JUNTOS.")}</h2>
                  <p>
                    {tr(
                      "Share your passport for a complimentary creative consultation.",
                      "Comparte tu pasaporte para una consulta creativa gratuita.",
                    )}
                  </p>
                  {textField(
                    tr("Email address", "Correo electrónico"),
                    answers.email,
                    (value) => update("email", value),
                    { required: true, type: "email" },
                  )}
                  {textField(
                    tr("Social profile (optional)", "Perfil social (opcional)"),
                    answers.social,
                    (value) => update("social", value),
                  )}
                  <button
                    className="bl-primary"
                    disabled={submitting || !submissionsAvailable}
                    onClick={submit}
                  >
                    {submitting ? "Sealing your passport…" : c.submit}
                  </button>
                  {!submissionsAvailable && (
                    <p role="status">{c.unavailable}</p>
                  )}
                  <small>
                    {tr(
                      "Your information is used to prepare your consultation. We will contact you about your inquiry.",
                      "Usaremos tu información para preparar tu consulta y contactarte sobre tu solicitud.",
                    )}
                  </small>
                </div>
              </section>
            )}
            {error && (
              <p className="bl-error" role="alert">
                {error}
              </p>
            )}
          </main>
        </div>
      )}
      {chapter === "sent" && (
        <main className="bl-sent">
          <div className="bl-envelope" aria-hidden="true">
            <span>S</span>
          </div>
          <p className="bl-script">
            {tr("A new chapter begins.", "Comienza un nuevo capítulo.")}
          </p>
          <h1>
            {tr("YOUR VISION IS ON ITS WAY.", "TU VISIÓN ESTÁ EN CAMINO.")}
          </h1>
          <p>
            {tr(
              "Thank you for sharing your world with SALRAZA. We’ll review your creative passport and follow up about your complimentary consultation.",
              "Gracias por compartir tu mundo con SALRAZA. Revisaremos tu pasaporte creativo y te contactaremos sobre tu consulta gratuita.",
            )}
          </p>
          {privateLink && (
            <a className="bl-quiet" href={privateLink}>
              {tr("View your private passport", "Ver tu pasaporte privado")}
            </a>
          )}
          {!emailSent && (
            <p>
              {tr(
                "Your passport was saved, but the confirmation email could not be sent. Save your private link now.",
                "Guardamos tu pasaporte, pero no pudimos enviar el correo de confirmación. Guarda tu enlace privado ahora.",
              )}
            </p>
          )}
          <Link className="bl-primary" href="/">
            {tr("Return to SALRAZA", "Volver a SALRAZA")}
          </Link>
        </main>
      )}
    </div>
  );
}
