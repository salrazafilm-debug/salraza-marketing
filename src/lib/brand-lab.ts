export const COLORS = [
  { name: "Red", hex: "#9f303e" },
  { name: "Orange", hex: "#cc7045" },
  { name: "Yellow", hex: "#e4bc54" },
  { name: "Green", hex: "#527d64" },
  { name: "Blue", hex: "#416b91" },
  { name: "Purple", hex: "#78628e" },
  { name: "Black", hex: "#191719" },
  { name: "White", hex: "#f3efe7" },
] as const;

export const TYPE_STYLES = [
  "Bold",
  "Elegant",
  "Minimal",
  "Vintage",
  "Streetwear",
  "Cinematic",
  "Futuristic",
  "Handwritten",
] as const;
export const INDUSTRIES = [
  "Tattoo artist",
  "Contractor",
  "Sports organization",
  "Restaurant",
  "Beauty and wellness",
  "Fashion",
  "Music",
  "Real estate",
  "Creative studio",
  "Other",
] as const;
export const INDUSTRIES_ES = [
  "Tatuador",
  "Contratista",
  "Organización deportiva",
  "Restaurante",
  "Belleza y bienestar",
  "Moda",
  "Música",
  "Bienes raíces",
  "Estudio creativo",
  "Otro",
] as const;
export const COLOR_ES: Record<string, string> = {
  Red: "Rojo",
  Orange: "Naranja",
  Yellow: "Amarillo",
  Green: "Verde",
  Blue: "Azul",
  Purple: "Morado",
  Black: "Negro",
  White: "Blanco",
};
export const TYPE_ES: Record<string, string> = {
  Bold: "Audaz",
  Elegant: "Elegante",
  Minimal: "Minimalista",
  Vintage: "Clásico",
  Streetwear: "Urbano",
  Cinematic: "Cinematográfico",
  Futuristic: "Futurista",
  Handwritten: "Manuscrito",
};
export const SERVICE_ES: Record<string, string> = {
  Photography: "Fotografía",
  Cinematography: "Cinematografía",
  "Brand identity": "Identidad de marca",
  Website: "Sitio web",
  "Social media": "Redes sociales",
  "Creative marketing": "Marketing creativo",
};
export const DIRECTION_ES: Record<string, string> = {
  Cinematic: "Cinematográfico",
  Human: "Humano",
  Energetic: "Energético",
  Community: "Comunidad",
  Celebratory: "Celebración",
  Editorial: "Editorial",
  Atmospheric: "Atmosférico",
  Warm: "Cálido",
  Driven: "Ambicioso",
};
export const IDEA_ES: Record<string, string> = {
  "Cinematic artist introduction": "Presentación cinematográfica del artista",
  "Professional tattoo portfolio": "Portafolio profesional de tatuajes",
  "Interactive studio website": "Sitio web interactivo del estudio",
  "Studio photography": "Fotografía de estudio",
  Merchandise: "Productos de marca",
  "Social campaign": "Campaña social",
  "Service website": "Sitio web de servicios",
  "Vehicle branding": "Marca en vehículos",
  "Uniform direction": "Diseño de uniformes",
  "Project photography": "Fotografía de proyectos",
  "Local campaign": "Campaña local",
  "Player posters": "Pósteres de atletas",
  "Highlight films": "Videos destacados",
  "Jersey direction": "Diseño de uniformes deportivos",
  "Recruitment campaign": "Campaña de reclutamiento",
  "Academy website": "Sitio web de la academia",
  "Menu photography": "Fotografía de menú",
  "Origin story film": "Video de origen",
  "Restaurant website": "Sitio web del restaurante",
  "Packaging direction": "Diseño de empaque",
  "Seasonal campaign": "Campaña de temporada",
  Lookbook: "Catálogo visual",
  "Campaign film": "Video de campaña",
  "Online storefront": "Tienda en línea",
  "Editorial portraits": "Retratos editoriales",
  "Brand story film": "Video de la historia de marca",
  "Editorial photography": "Fotografía editorial",
  "Distinctive website": "Sitio web distintivo",
  "Visual identity": "Identidad visual",
};
export const SERVICES = [
  "Photography",
  "Cinematography",
  "Brand identity",
  "Website",
  "Social media",
  "Creative marketing",
] as const;

export const DIRECTIONS = [
  { name: "Cinematic", image: "/portfolio/stadium-lights.jpg" },
  { name: "Human", image: "/portfolio/crew-team-photo.jpg" },
  { name: "Energetic", image: "/portfolio/volleyball-game.jpg" },
  { name: "Community", image: "/portfolio/marksmen-handshake.jpg" },
  { name: "Celebratory", image: "/portfolio/festival-fireworks.jpg" },
  { name: "Editorial", image: "/portfolio/lady-marksmen-jerseys.jpg" },
  { name: "Atmospheric", image: "/portfolio/soccer-huddle.jpg" },
  { name: "Warm", image: "/portfolio/catering-event.jpg" },
  { name: "Driven", image: "/portfolio/marksmen-boys-jerseys.jpg" },
] as const;

export type BrandLabAnswers = {
  name: string;
  brand: string;
  industry: string;
  origin: string;
  based: string;
  story: string;
  inspiration: string;
  stage: string;
  personality: string;
  colors: string[];
  paletteHexes: string[];
  symbols: string;
  direction: string;
  typography: string;
  goals: string;
  ideas: string;
  services: string[];
  serviceResponses: Record<string, boolean>;
  email: string;
  social: string;
  idealCustomer: string;
  difference: string;
  visualDislikes: string;
  customerFeeling: string;
  photoPreferences: string;
  videoPreferences: string;
  cameraComfort: string;
  notes: string;
  links: string[];
};

export const EMPTY_ANSWERS: BrandLabAnswers = {
  name: "",
  brand: "",
  industry: "",
  origin: "",
  based: "",
  story: "",
  inspiration: "",
  stage: "",
  personality: "",
  colors: [],
  paletteHexes: [],
  symbols: "",
  direction: "",
  typography: "",
  goals: "",
  ideas: "",
  services: [],
  serviceResponses: {},
  email: "",
  social: "",
  idealCustomer: "",
  difference: "",
  visualDislikes: "",
  customerFeeling: "",
  photoPreferences: "",
  videoPreferences: "",
  cameraComfort: "",
  notes: "",
  links: [],
};

export function ideaSuggestions(industry: string): string[] {
  const value = industry.toLowerCase();
  if (value.includes("tattoo") || value.includes("tatu"))
    return [
      "Cinematic artist introduction",
      "Professional tattoo portfolio",
      "Interactive studio website",
      "Studio photography",
      "Merchandise",
      "Social campaign",
    ];
  if (value.includes("contract") || value.includes("contrat"))
    return [
      "Service website",
      "Vehicle branding",
      "Uniform direction",
      "Project photography",
      "Local campaign",
    ];
  if (value.includes("sport") || value.includes("deport"))
    return [
      "Player posters",
      "Highlight films",
      "Jersey direction",
      "Recruitment campaign",
      "Academy website",
    ];
  if (value.includes("restaurant"))
    return [
      "Menu photography",
      "Origin story film",
      "Restaurant website",
      "Packaging direction",
      "Seasonal campaign",
    ];
  if (value.includes("fashion") || value.includes("moda"))
    return [
      "Lookbook",
      "Campaign film",
      "Online storefront",
      "Packaging direction",
      "Editorial portraits",
    ];
  return [
    "Brand story film",
    "Editorial photography",
    "Distinctive website",
    "Visual identity",
    "Social campaign",
  ];
}
