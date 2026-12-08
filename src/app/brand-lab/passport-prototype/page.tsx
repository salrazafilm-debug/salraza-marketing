"use client";
import dynamic from "next/dynamic";
import { EMPTY_ANSWERS } from "@/lib/brand-lab";
const Passport = dynamic(
  () => import("@/components/brand-lab/Passport3D").then((m) => m.Passport3D),
  { ssr: false },
);
export default function Page() {
  return (
    <main
      style={{
        background: "#30101b",
        color: "#f0e3d4",
        minHeight: "100svh",
        padding: "2rem",
      }}
    >
      <h1>SALRAZA Creative Passport</h1>
      <p>Isolated 3D motion prototype</p>
      <Passport
        answers={{
          ...EMPTY_ANSWERS,
          name: "Avery",
          brand: "Northline Studio",
          industry: "Creative studio",
          stage: "Launch + Grow",
          direction: "Luxury + Minimal",
          typography: "Elegant",
          services: ["Photography", "Website"],
          paletteHexes: ["#681b2e", "#eac463"],
        }}
      />
    </main>
  );
}
