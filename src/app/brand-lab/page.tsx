import type { Metadata } from "next";
import { BrandLab } from "@/components/brand-lab/BrandLab";

export const metadata: Metadata = {
  title: { absolute: "The Brand Lab | SALRAZA" },
  description:
    "Discover your story, explore a creative direction, and imagine what your brand could become with SALRAZA.",
};

export default function BrandLabPage() {
  return <BrandLab />;
}
