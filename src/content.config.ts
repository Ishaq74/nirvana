import { defineCollection, z } from "astro:content";
import { getDrizzle } from "./lib/drizzle";

// --- liste explicite de tous les schémas disponibles
import * as contact from "./lib/database/schema/contact";
import * as faqs from "./lib/database/schema/faqs";
import * as formations from "./lib/database/schema/formations";
import * as gallery from "./lib/database/schema/gallery";
import * as reservations from "./lib/database/schema/reservations";
import * as services from "./lib/database/schema/services";
import * as siteidentity from "./lib/database/schema/siteidentity";
import * as team from "./lib/database/schema/team";
import * as testimonials from "./lib/database/schema/testimonials";

// Connexion via util existant; si indisponible → loaders retournent []
let dbPromise: Promise<any> | null = null;
async function getDb() {
  try {
    if (!dbPromise) dbPromise = getDrizzle();
    return await dbPromise;
  } catch (e) {
    console.warn("[content.config] DB indisponible:", (e as any)?.message);
    return null;
  }
}

// --- exporte explicitement chaque collection (noms connus)
export const collections = {
  services: defineCollection({
    schema: z.object({}).passthrough(),
    loader: async () => {
      const d = await getDb();
      if (!d) return [];
      try {
        const rows = await d.select().from((services as any).services);
        return rows.map((r: any) => ({
          ...r,
          features: r.features ? safeJson(r.features) : [],
          id: String(r.slug ?? r.id),
        }));
      } catch (e) {
        console.warn("services loader error", (e as any).message); return [];
      }
    },
  }),
  siteSettings: defineCollection({
    schema: z.object({}).passthrough(),
    loader: async () => {
      const d = await getDb();
      if (!d) return [];
      try {
  const rows = await d.select().from((siteidentity as any).siteSettings);
  return rows.map((r: any) => ({ ...r, id: String(r.id) }));
      } catch (e) {
        console.warn("siteSettings loader error", (e as any).message); return [];
      }
    },
  }),
  formations: defineCollection({
    schema: z.object({}).passthrough(),
    loader: async () => {
      const d = await getDb();
      if (!d) return [];
      try {
        const rows = await d.select().from((formations as any).formations);
        return rows.map((r: any) => ({
          ...r,
          features: r.features ? safeJson(r.features) : [],
          id: String(r.slug ?? r.id),
        }));
      } catch (e) { console.warn("formations loader error", (e as any).message); return [];}    
    },
  }),
  faqs: defineCollection({
    schema: z.object({}).passthrough(),
    loader: async () => {
      const d = await getDb();
      if (!d) return [];
      try {
  const rows = await d.select().from((faqs as any).faqs);
  return rows.map((r: any) => ({ ...r, id: String(r.id) }));
      } catch (e) { console.warn("faqs loader error", (e as any).message); return [];}    
    },
  }),
  gallery: defineCollection({
    schema: z.object({}).passthrough(),
    loader: async () => {
      const d = await getDb();
      if (!d) return [];
      try {
        const rows = await d.select().from((gallery as any).gallery);
        return rows.map((r: any) => ({
          ...r,
          images: r.images ? safeJson(r.images) : [],
          id: String(r.slug ?? r.id),
        }));
      } catch (e) { console.warn("gallery loader error", (e as any).message); return [];}    
    },
  }),
  reservations: defineCollection({
    schema: z.object({}).passthrough(),
    loader: async () => {
      const d = await getDb();
      if (!d) return [];
  try { const rows = await d.select().from((reservations as any).reservations); return rows.map((r: any)=>({ ...r, id:String(r.id) })); }
      catch (e) { console.warn("reservations loader error", (e as any).message); return [];}    
    },
  }),
  contact: defineCollection({
    schema: z.object({}).passthrough(),
    loader: async () => {
      const d = await getDb();
      if (!d) return [];
  try { const rows = await d.select().from((contact as any).contact); return rows.map((r: any)=>({ ...r, id:String(r.id) })); }
      catch (e) { console.warn("contact loader error", (e as any).message); return [];}    
    },
  }),
  teamMembers: defineCollection({
    schema: z.object({}).passthrough(),
    loader: async () => {
      const d = await getDb();
      if (!d) return [];
      try {
        const rows = await d.select().from((team as any).teamMembers);
        return rows.map((r: any) => ({
          ...r,
          certifications: r.certifications ? safeJson(r.certifications) : [],
          achievements: r.achievements ? safeJson(r.achievements) : [],
          social: {
            instagram: r.social_instagram || "",
            linkedin: r.social_linkedin || "",
            email: r.social_email || "",
          },
          id: String(r.slug ?? r.id),
        }));
      } catch (e) { console.warn("teamMembers loader error", (e as any).message); return [];}    
    },
  }),
  testimonials: defineCollection({
    schema: z.object({}).passthrough(),
    loader: async () => {
      const d = await getDb();
      if (!d) return [];
      try {
  const rows = await d.select().from((testimonials as any).testimonials);
  return rows.map((r: any) => ({ ...r, id: String(r.slug ?? r.id) }));
      } catch (e) { console.warn("testimonials loader error", (e as any).message); return [];}    
    },
  }),
};

// Utilitaire JSON safe
function safeJson(value: any) {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string" || !value.trim()) return [];
  try { return JSON.parse(value); } catch { return []; }
}
