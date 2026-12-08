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
import { StudioJourney } from "./StudioJourney";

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

  return <StudioJourney answers={answers} update={update} uploads={uploads} addFiles={addFiles} removeUpload={removeUpload} caption={(index,value)=>setUploads(current=>current.map((item,i)=>i===index?{...item,caption:value}:item))} download={downloadPassport} submit={submit} available={submissionsAvailable} submitting={submitting} sent={chapter==="sent"} error={error} privateLink={privateLink}/>;
}
