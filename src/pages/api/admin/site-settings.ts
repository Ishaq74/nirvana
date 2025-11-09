import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { getDrizzle } from '@lib/drizzle';
import { siteSettings } from '@lib/database/schema/siteidentity';
import { requireSession } from '@lib/auth';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const session = await requireSession(request.headers);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Non autorisé' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const db = (await getDrizzle())!;
    const rows = await db.select().from(siteSettings).where(eq(siteSettings.id, 1));
    return new Response(JSON.stringify(rows[0] ?? null), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error("Database error:", error);
    return new Response(JSON.stringify({ error: 'Erreur serveur', details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  const session = await requireSession(request.headers, { role: 'admin' });
  if (!session) {
    return new Response(JSON.stringify({ error: 'Non autorisé' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const data = await request.json();
    const db = (await getDrizzle())!;
    const updated = await db.update(siteSettings).set({
      site_name: data.site_name,
      site_description: data.site_description,
      contact_email: data.contact_email,
      contact_phone: data.contact_phone,
      contact_address: data.contact_address,
      social_instagram: data.social_instagram,
      social_facebook: data.social_facebook,
      social_tiktok: data.social_tiktok,
      business_hours: data.business_hours,
      smtp_host: data.smtp_host,
      smtp_port: data.smtp_port,
      smtp_username: data.smtp_username,
      smtp_password: data.smtp_password,
      smtp_secure: data.smtp_secure,
      smtp_from_name: data.smtp_from_name,
      updated_at: new Date().toISOString(),
    }).where(eq(siteSettings.id, 1)).returning();
    return new Response(JSON.stringify(updated[0]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error("Database error:", error);
    return new Response(JSON.stringify({ error: 'Erreur lors de la mise à jour', details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};