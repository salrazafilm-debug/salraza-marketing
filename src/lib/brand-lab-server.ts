import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase";
import { EMPTY_ANSWERS, type BrandLabAnswers } from "@/lib/brand-lab";

export const BRAND_LAB_BUCKET = "brand-lab-private";
export const MAX_FILES = 6;
export const MAX_FILE_SIZE = 8_000_000;
export const MAX_REQUEST_SIZE = 50_000_000;

export function hashToken(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
export function newToken() {
  return randomBytes(24).toString("base64url");
}
type UploadTicket = {
  path: string;
  name: string;
  type: string;
  size: number;
  expires: number;
};
export function signUploadTicket(value: UploadTicket) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is required");
  const payload = Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${payload}.${createHmac("sha256", secret).update(payload).digest("base64url")}`;
}
export function verifyUploadTicket(ticket: string): UploadTicket | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  const [payload, signature] = ticket.split(".");
  if (!payload || !signature || payload.length > 2000) return null;
  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  if (
    signature.length !== expected.length ||
    !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  )
    return null;
  try {
    const value = JSON.parse(
      Buffer.from(payload, "base64url").toString(),
    ) as UploadTicket;
    return value.expires > Date.now() &&
      /^staging\/[0-9a-f-]{36}\.(jpg|png|webp|heic)$/.test(value.path) &&
      value.size > 0 &&
      value.size <= MAX_FILE_SIZE
      ? value
      : null;
  } catch {
    return null;
  }
}
export function labDb() {
  return getSupabaseAdmin();
}

function limited(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function list(value: unknown, maxItems: number, maxLength: number) {
  return Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === "string")
        .slice(0, maxItems)
        .map((item) => item.trim().slice(0, maxLength))
    : [];
}

export function validateAnswers(raw: unknown): BrandLabAnswers | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const source = raw as Record<string, unknown>;
  const answer: BrandLabAnswers = {
    ...EMPTY_ANSWERS,
    name: limited(source.name, 120),
    brand: limited(source.brand, 160),
    industry: limited(source.industry, 120),
    origin: limited(source.origin, 120),
    based: limited(source.based, 120),
    story: limited(source.story, 3000),
    inspiration: limited(source.inspiration, 2000),
    stage: limited(source.stage, 120),
    personality: limited(source.personality, 500),
    colors: list(source.colors, 8, 30),
    paletteHexes: list(source.paletteHexes, 8, 7).filter((hex) =>
      /^#[0-9a-f]{6}$/i.test(hex),
    ),
    symbols: limited(source.symbols, 500),
    direction: limited(source.direction, 100),
    typography: limited(source.typography, 100),
    goals: limited(source.goals, 1500),
    ideas: limited(source.ideas, 1500),
    services: list(source.services, 6, 100),
    serviceResponses: Object.fromEntries(
      Object.entries(
        source.serviceResponses && typeof source.serviceResponses === "object"
          ? source.serviceResponses
          : {},
      ).filter(
        ([key, value]) =>
          ["Brand identity", "Social media", "Photography", "Website"].includes(
            key,
          ) && typeof value === "boolean",
      ),
    ),
    email: limited(source.email, 254).toLowerCase(),
    social: limited(source.social, 300),
    idealCustomer: limited(source.idealCustomer, 1000),
    difference: limited(source.difference, 1000),
    visualDislikes: limited(source.visualDislikes, 1000),
    customerFeeling: limited(source.customerFeeling, 1000),
    photoPreferences: limited(source.photoPreferences, 1000),
    videoPreferences: limited(source.videoPreferences, 1000),
    cameraComfort: limited(source.cameraComfort, 300),
    notes: limited(source.notes, 2000),
    links: list(source.links, 12, 500).filter((link) => {
      try {
        return ["http:", "https:"].includes(new URL(link).protocol);
      } catch {
        return false;
      }
    }),
  };
  if (
    !answer.name ||
    !answer.brand ||
    !answer.industry ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answer.email)
  )
    return null;
  return answer;
}

export async function validInvitation(code: string) {
  if (!/^[A-Za-z0-9_-]{16,100}$/.test(code)) return null;
  const { data, error } = await labDb()
    .from("brand_lab_invitations")
    .select(
      "id,client_name,brand_name,welcome,photo_url,custom_questions,visual_options,expires_at,revoked_at",
    )
    .eq("code_hash", hashToken(code))
    .maybeSingle();
  if (
    error ||
    !data ||
    data.revoked_at ||
    (data.expires_at && new Date(data.expires_at).getTime() < Date.now())
  )
    return null;
  return data;
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendLabMail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const configuredFrom =
    process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
  const fromAddress = configuredFrom.match(/<([^>]+)>/)?.[1] || configuredFrom;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `SALRAZA <${fromAddress}>`,
      to,
      subject,
      html,
    }),
  });
  return response.ok;
}

export async function validImage(file: Blob): Promise<boolean> {
  if (file.size === 0 || file.size > MAX_FILE_SIZE) return false;
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (file.type === "image/jpeg")
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (file.type === "image/png")
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  if (file.type === "image/webp")
    return (
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  if (file.type === "image/heic")
    return (
      String.fromCharCode(...bytes.slice(4, 8)) === "ftyp" &&
      ["heic", "heix", "hevc", "mif1"].includes(
        String.fromCharCode(...bytes.slice(8, 12)),
      )
    );
  return false;
}
