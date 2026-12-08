"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { BrandLabAnswers } from "@/lib/brand-lab";
import "./future-studio.css";

type ObjectKey = "monitor" | "laptop" | "phone" | "tablet" | "cap" | "shirt" | "card";
type Industry = "tattoo" | "restaurant" | "contractor" | "sports" | "beauty" | "creative";
const objects: { key: ObjectKey; label: string }[] = [
  { key: "monitor", label: "Desktop website" },
  { key: "laptop", label: "Laptop website" },
  { key: "phone", label: "Mobile and social" },
  { key: "tablet", label: "Identity board" },
  { key: "cap", label: "Embroidered cap" },
  { key: "shirt", label: "Studio clothing" },
  { key: "card", label: "Printed card" },
];

function industryOf(value: string): Industry {
  const v = value.toLowerCase();
  if (/tattoo|ink|pierc/.test(v)) return "tattoo";
  if (/restaurant|chef|food|cafe|catering/.test(v)) return "restaurant";
  if (/contract|build|construct|roof|plumb|electric/.test(v)) return "contractor";
  if (/sport|athlet|team|academy|fitness/.test(v)) return "sports";
  if (/beauty|hair|salon|cosmetic|makeup|esthetic/.test(v)) return "beauty";
  return "creative";
}

const content: Record<Industry, { eyebrow: string; headline: string; cta: string; services: string[]; image?: string }> = {
  tattoo: { eyebrow: "PRIVATE TATTOO STUDIO", headline: "Make your mark.", cta: "Book a consultation", services: ["Custom work", "Selected pieces", "The studio"], image: "/brand-lab/studio-tattoo.webp" },
  restaurant: { eyebrow: "A PLACE TO GATHER", headline: "Made to savor.", cta: "Explore the menu", services: ["Our menu", "The table", "Reservations"], image: "/brand-lab/studio-restaurant.webp" },
  contractor: { eyebrow: "CRAFTED TO LAST", headline: "Built with purpose.", cta: "See our work", services: ["Projects", "Our process", "Get an estimate"], image: "/brand-lab/studio-contractor.webp" },
  sports: { eyebrow: "THE NEXT GENERATION", headline: "Made for the moment.", cta: "Join the movement", services: ["Programs", "The team", "Our story"], image: "/brand-lab/studio-sports.webp" },
  beauty: { eyebrow: "YOUR MOMENT, REIMAGINED", headline: "Feel like yourself.", cta: "Book an appointment", services: ["Treatments", "Our studio", "Book now"], image: "/brand-lab/studio-beauty.webp" },
  creative: { eyebrow: "AN INDEPENDENT STUDIO", headline: "A world of your own.", cta: "Explore our work", services: ["Work", "About", "Contact"] },
};

function Site({ a, mobile = false, interactive = false, image }: { a: BrandLabAnswers; mobile?: boolean; interactive?: boolean; image?: string }) {
  const kind = industryOf(a.industry);
  const info = content[kind];
  const [section, setSection] = useState(0);
  const brand = a.brand.trim() || "YOUR BRAND";
  const editorial = /editorial|elegant|luxury|vintage|cinematic/i.test(`${a.typography} ${a.direction}`);
  const layout = /minimal|clean|luxury/i.test(a.direction) ? "quiet" : /street|bold|modern/i.test(a.direction) ? "impact" : "cinematic";
  const heroImage = image || info.image;
  return <div className={`fs-site fs-site--${layout} fs-site--${kind} ${mobile ? "fs-site--mobile" : ""} ${editorial ? "fs-site--editorial" : ""}`}>
    <header className="fs-site-nav"><strong>{brand}</strong><div>{interactive ? info.services.map((s, i) => <button className={section === i ? "active" : ""} onClick={() => setSection(i)} key={s}>{s}</button>) : info.services.map(s => <span key={s}>{s}</span>)}</div></header>
    <div className="fs-site-hero" style={heroImage ? { backgroundImage: `linear-gradient(90deg, rgba(12,9,10,.75), rgba(12,9,10,.05)), url("${heroImage}")` } : undefined}>
      <div className="fs-site-copy"><small>{section ? info.services[section] : info.eyebrow}</small><h3>{section ? (section === 1 ? "The details make the difference." : "Your next chapter starts here.") : info.headline}</h3><p>{a.based ? `From ${a.based}, with intention.` : "Thoughtful work, made personal."}</p>{interactive ? <button className="fs-site-button" onClick={() => setSection(2)}>{info.cta} ↗</button> : <span className="fs-site-button">{info.cta} ↗</span>}</div>
    </div>
    <div className="fs-site-bottom"><span>{brand}</span><span>{a.industry || "Creative studio"} · {a.based || "Everywhere"}</span></div>
  </div>;
}

function Wordmark({ brand, kind }: { brand: string; kind: "cap" | "shirt" }) {
  return <svg className={`fs-ink fs-ink--${kind}`} viewBox="0 0 300 100" role="img" aria-label={`${brand} wordmark`} preserveAspectRatio="xMidYMid meet"><defs><filter id={`fs-fabric-${kind}`}><feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="4" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale={kind === "cap" ? "2.5" : "4"}/></filter><linearGradient id={`fs-thread-${kind}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="white" stopOpacity=".55"/><stop offset=".5" stopColor="white" stopOpacity=".05"/><stop offset="1" stopColor="black" stopOpacity=".5"/></linearGradient></defs><text x="150" y="60" textAnchor="middle" textLength="255" lengthAdjust="spacingAndGlyphs" filter={`url(#fs-fabric-${kind})`}>{brand.slice(0, 18).toUpperCase()}</text><text x="150" y="60" textAnchor="middle" textLength="255" lengthAdjust="spacingAndGlyphs" fill={`url(#fs-thread-${kind})`} opacity=".35">{brand.slice(0, 18).toUpperCase()}</text></svg>;
}

function Identity({ a, palette }: { a: BrandLabAnswers; palette: string[] }) {
  const brand = a.brand || "YOUR BRAND";
  return <div className="fs-identity"><small>THE IDENTITY / 01</small><div className="fs-identity-mark">{brand}</div><p>{a.direction || "Cinematic"} direction<br/>{a.typography || "Editorial"} typography</p><div className="fs-identity-swatches">{palette.map((color, i) => <span key={i} style={{ background: color }} />)}</div><span className="fs-identity-foot">{a.industry || "Creative studio"} · {a.based || "Your world"}</span></div>;
}

export function FutureStudio({ answers: a, image }: { answers: BrandLabAnswers; image?: string }) {
  const [focus, setFocus] = useState<ObjectKey | null>(null);
  const [mobileObject, setMobileObject] = useState<ObjectKey>("laptop");
  const [social, setSocial] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const brand = a.brand.trim() || "YOUR BRAND";
  const palette = a.paletteHexes.length ? a.paletteHexes : ["#5a1c29", "#c68b49", "#e8d5b6"];
  const style = { "--fs-primary": palette[0], "--fs-accent": palette[1] || "#d5a35b", "--fs-paper": palette[2] || "#e8d5b6" } as CSSProperties;
  useEffect(() => { if (focus) closeRef.current?.focus(); }, [focus]);
  useEffect(() => { if (!focus) return; const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFocus(null); }; document.addEventListener("keydown", onKey); return () => document.removeEventListener("keydown", onKey); }, [focus]);
  const socialView = <div className="fs-social"><div className="fs-social-head">◎ <span>{brand}</span> ···</div><div className="fs-social-avatar">{brand[0]}</div><strong>{brand}</strong><p>{a.industry || "Creative studio"}<br/>{a.based || "Your world"}</p><div className="fs-social-grid">{[0,1,2,3].map(i => <span key={i} style={content[industryOf(a.industry)].image ? { backgroundImage: `url(${content[industryOf(a.industry)].image})` } : undefined}/>)}</div></div>;
  const card = <div className={`fs-business-card ${flipped ? "is-flipped" : ""}`} onClick={() => setFlipped(!flipped)}><div className="fs-business-card-front"><b>{brand}</b><small>{a.name || "Your name"}<br/>{a.industry || "Creative studio"}</small></div><div className="fs-business-card-back"><b>{brand}</b><small>{a.based || "Made with intention"}</small></div></div>;
  return <section className="fs-root" style={style} aria-label="Interactive future studio">
    <div className="fs-scene">
      <div className="fs-scene-heading"><span>THE FUTURE STUDIO / LIVE PREVIEW</span><strong>Your vision, in every detail.</strong></div>
      <button className="fs-object fs-monitor" onClick={() => setFocus("monitor")} aria-label="Open desktop website preview"><span className="fs-monitor-bezel"><span className="fs-screen"><Site a={a} image={image}/></span></span><span className="fs-monitor-neck"/><span className="fs-monitor-foot"/><span className="fs-hotspot">Explore website ↗</span></button>
      <button className="fs-object fs-laptop" onClick={() => setFocus("laptop")} aria-label="Open laptop website preview"><span className="fs-laptop-lid"><span className="fs-screen"><Site a={a} image={image}/></span></span><span className="fs-laptop-base"><span className="fs-laptop-keys"/></span><span className="fs-hotspot">Explore website ↗</span></button>
      <button className="fs-object fs-phone" onClick={() => { setSocial(false); setFocus("phone"); }} aria-label="Open mobile and social preview"><span className="fs-phone-body"><span className="fs-phone-notch"/><span className="fs-screen"><Site a={a} mobile image={image}/></span></span><span className="fs-hotspot">Explore mobile ↗</span></button>
      <button className="fs-object fs-tablet" onClick={() => setFocus("tablet")} aria-label="Open identity board"><span className="fs-tablet-body"><span className="fs-screen"><Identity a={a} palette={palette}/></span></span><span className="fs-hotspot">Explore identity ↗</span></button>
      <button className="fs-object fs-cap" onClick={() => setFocus("cap")} aria-label="Open cap preview"><img src="/brand-lab/cap.webp" alt=""/><Wordmark brand={brand} kind="cap"/><span className="fs-hotspot">Explore cap ↗</span></button>
      <button className="fs-object fs-shirt" onClick={() => setFocus("shirt")} aria-label="Open clothing preview"><img src="/brand-lab/shirt.webp" alt=""/><Wordmark brand={brand} kind="shirt"/><span className="fs-hotspot">Explore clothing ↗</span></button>
      <button className="fs-object fs-cards" onClick={() => setFocus("card")} aria-label="Open printed card preview"><span className="fs-card-under"/><span className="fs-card-over"><b>{brand}</b><small>{a.name || "Your name"}<br/>{a.industry || "Creative studio"}</small></span><span className="fs-hotspot">Explore cards ↗</span></button>
      <span className="fs-scene-caption">SELECT AN OBJECT TO EXPLORE <span>↗</span></span>
    </div>
    <div className="fs-mobile-picker" aria-label="Studio objects">{objects.map(o => <button key={o.key} className={mobileObject === o.key ? "active" : ""} onClick={() => { setMobileObject(o.key); if (o.key === "phone") setSocial(false); setFocus(o.key); }}>{o.label} ↗</button>)}</div>
    {focus && <div className="fs-overlay" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setFocus(null); }}><div className="fs-dialog" role="dialog" aria-modal="true" aria-label={`${objects.find(o => o.key === focus)?.label} preview`}><div className="fs-dialog-top"><span>SALRAZA / FUTURE STUDIO / {objects.find(o => o.key === focus)?.label.toUpperCase()}</span><button ref={closeRef} onClick={() => setFocus(null)}>Close ×</button></div><div className={`fs-dialog-stage fs-dialog-stage--${focus}`}>
      {(focus === "monitor" || focus === "laptop") && <div className="fs-expanded-site"><Site a={a} interactive image={image}/></div>}
      {focus === "phone" && <><div className="fs-preview-switch"><button className={!social ? "active" : ""} onClick={() => setSocial(false)}>Website</button><button className={social ? "active" : ""} onClick={() => setSocial(true)}>Social</button></div><div className="fs-expanded-phone">{social ? socialView : <Site a={a} mobile interactive image={image}/>}</div></>}
      {focus === "tablet" && <div className="fs-expanded-identity"><Identity a={a} palette={palette}/></div>}
      {(focus === "cap" || focus === "shirt") && <div className={`fs-expanded-merch fs-expanded-merch--${focus}`}><img src={`/brand-lab/${focus}.webp`} alt={`Blank ${focus} with ${brand} exploratory wordmark`}/><Wordmark brand={brand} kind={focus}/></div>}
      {focus === "card" && <div className="fs-expanded-card">{card}<button onClick={() => setFlipped(!flipped)}>Flip card ↺</button></div>}
    </div><p className="fs-dialog-hint">Exploratory concept · Your choices update this preview live.</p></div></div>}
  </section>;
}
