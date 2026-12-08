"use client";

import { useState } from "react";
import { EMPTY_ANSWERS } from "@/lib/brand-lab";
import { FutureStudio } from "./FutureStudio";

const colors = ["#5a1c29", "#bd7a41", "#d9c8aa", "#1c2424", "#2d4e4c", "#557ea2"];

export function StudioPrototype() {
  const [a, setA] = useState({ ...EMPTY_ANSWERS, brand: "Sable Ink", name: "Alex Rivera", industry: "Tattoo artist", based: "Brooklyn", direction: "Cinematic", typography: "Editorial", paletteHexes: [colors[0], colors[1], colors[2]] });
  const change = (key: keyof typeof a, value: string | string[]) => setA({ ...a, [key]: value });
  return <main style={{ minHeight: "100vh", background: "#100608", color: "#f4e7d4", padding: "clamp(20px,4vw,60px)" }}>
    <div style={{ maxWidth: 1440, margin: "auto" }}><p style={{ color: "#d6a76d", letterSpacing: ".22em", fontSize: 12 }}>SALRAZA / BRAND LAB / REVIEW PROTOTYPE</p><h1 style={{ font: "clamp(36px,5vw,72px) Georgia,serif", margin: "10px 0" }}>The Future Studio</h1><p style={{ color: "#c3a69a", marginBottom: 25 }}>Change a choice. Every object responds. Select an object to explore it.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 20 }}><label>Brand<br/><input aria-label="Brand name" value={a.brand} onChange={e => change("brand", e.target.value)} style={input}/></label><label>Industry<br/><select aria-label="Industry" value={a.industry} onChange={e => change("industry", e.target.value)} style={input}>{["Tattoo artist", "Restaurant", "Contractor", "Sports academy", "Beauty studio", "Creative studio"].map(v => <option key={v}>{v}</option>)}</select></label><label>Direction<br/><select aria-label="Direction" value={a.direction} onChange={e => change("direction", e.target.value)} style={input}>{["Cinematic", "Clean", "Streetwear", "Luxury", "Minimal"].map(v => <option key={v}>{v}</option>)}</select></label><label>Typography<br/><select aria-label="Typography" value={a.typography} onChange={e => change("typography", e.target.value)} style={input}>{["Editorial", "Bold", "Elegant", "Minimal"].map(v => <option key={v}>{v}</option>)}</select></label><label>Primary color<br/><select aria-label="Primary color" value={a.paletteHexes[0]} onChange={e => change("paletteHexes", [e.target.value, a.paletteHexes[1], a.paletteHexes[2]])} style={input}>{colors.map(v => <option key={v} value={v}>{v}</option>)}</select></label></div>
      <FutureStudio answers={a}/>
    </div>
  </main>;
}
const input = { marginTop: 5, padding: "10px 12px", background: "#2b171a", color: "#f4e7d4", border: "1px solid #906947", borderRadius: 2 };
