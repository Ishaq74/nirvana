import type { APIRoute } from 'astro';
import { asc, eq } from 'drizzle-orm';
import { getDrizzle } from '@lib/drizzle';
import { teamMembers } from '@lib/database/schema/team';
import { requireSession } from '@lib/auth';

export const prerender = false;

// Authentication check helper
// DRY helper imported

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
    const rows = await db.select().from(teamMembers).orderBy(asc(teamMembers.sort_order));
    return new Response(JSON.stringify(rows), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error("Error fetching team:", error);
    return new Response(JSON.stringify({ 
      error: 'Erreur serveur', 
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  const session = await requireSession(request.headers, { role: 'editor' });
  if (!session) {
    return new Response(JSON.stringify({ error: 'Non autorisé' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const data = await request.json();
    const db = (await getDrizzle())!;
    const inserted = await db.insert(teamMembers).values({
      slug: data.slug,
      name: data.name,
      role: data.role,
      speciality: data.speciality,
      image_path: data.image_path,
      experience: data.experience,
      description: data.description,
      certifications: data.certifications,
      achievements: data.achievements,
      social_instagram: data.social_instagram,
      social_linkedin: data.social_linkedin,
      social_email: data.social_email,
      sort_order: data.sort_order,
    }).returning();
    return new Response(JSON.stringify(inserted[0]), { status: 201, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error("Database error:", error);
    return new Response(JSON.stringify({ error: 'Erreur lors de la création', details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  const session = await requireSession(request.headers, { role: 'editor' });
  if (!session) {
    return new Response(JSON.stringify({ error: 'Non autorisé' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const data = await request.json();
    const db = (await getDrizzle())!;
    const updated = await db.update(teamMembers).set({
      slug: data.slug,
      name: data.name,
      role: data.role,
      speciality: data.speciality,
      image_path: data.image_path,
      experience: data.experience,
      description: data.description,
      certifications: data.certifications,
      achievements: data.achievements,
      social_instagram: data.social_instagram,
      social_linkedin: data.social_linkedin,
      social_email: data.social_email,
      sort_order: data.sort_order,
    }).where(eq(teamMembers.id, data.id)).returning();
    return new Response(JSON.stringify(updated[0]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error("Database error:", error);
    return new Response(JSON.stringify({ error: 'Erreur lors de la mise à jour', details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const DELETE: APIRoute = async ({ request }) => {
  const session = await requireSession(request.headers, { role: 'editor' });
  if (!session) {
    return new Response(JSON.stringify({ error: 'Non autorisé' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return new Response(JSON.stringify({ error: 'ID requis' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const db = (await getDrizzle())!;
    const deleted = await db.delete(teamMembers).where(eq(teamMembers.id, Number(id))).returning({ id: teamMembers.id });
    if (deleted.length === 0) {
      return new Response(JSON.stringify({ error: 'Membre non trouvé' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(JSON.stringify({ success: true, id: deleted[0].id }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error("Database error:", error);
    return new Response(JSON.stringify({ error: 'Erreur lors de la suppression', details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};