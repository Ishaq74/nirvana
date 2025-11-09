import type { APIRoute } from 'astro';
import { asc, eq } from 'drizzle-orm';
import { getDrizzle } from '@lib/drizzle';
import { formations as formationsTable } from '@lib/database/schema/formations';
import { requireSession } from '@lib/auth';

export const prerender = false;

// Centralized auth is used via better-auth session helper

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
    const rows = await db.select().from(formationsTable).orderBy(asc(formationsTable.sort_order));
    return new Response(JSON.stringify(rows), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error("Error fetching formations:", error);
    return new Response(JSON.stringify({ error: 'Erreur serveur', details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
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
    const inserted = await db.insert(formationsTable).values({
      id: data.id ?? undefined,
      slug: data.slug,
      title: data.title,
      subtitle: data.subtitle,
      description: data.description,
      level: data.level,
      duration: data.duration,
      participants: data.participants,
      price: data.price,
      features: Array.isArray(data.features) ? JSON.stringify(data.features) : (data.features ?? '[]'),
      image_path: data.image_path,
      badge: data.badge,
      sort_order: data.sort_order,
    }).returning();
    return new Response(JSON.stringify(inserted[0]), { status: 201, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error("Error creating formation:", error);
    return new Response(JSON.stringify({ error: 'Erreur lors de la création', details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined }), {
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
    const updated = await db.update(formationsTable).set({
      slug: data.slug,
      title: data.title,
      subtitle: data.subtitle,
      description: data.description,
      level: data.level,
      duration: data.duration,
      participants: data.participants,
      price: data.price,
      features: Array.isArray(data.features) ? JSON.stringify(data.features) : (data.features ?? '[]'),
      image_path: data.image_path,
      badge: data.badge,
      sort_order: data.sort_order,
      updated_at: new Date().toISOString(),
    }).where(eq(formationsTable.id, data.id)).returning();
    return new Response(JSON.stringify(updated[0]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error("Error updating formation:", error);
    return new Response(JSON.stringify({ error: 'Erreur lors de la mise à jour', details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const DELETE: APIRoute = async ({ request }) => {
  const session = await requireSession(request.headers, { role: 'admin' });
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
    const deleted = await db.delete(formationsTable).where(eq(formationsTable.id, Number(id))).returning({ id: formationsTable.id });
    if (deleted.length === 0) {
      return new Response(JSON.stringify({ error: 'Formation non trouvée' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(JSON.stringify({ success: true, id: deleted[0].id }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error("Error deleting formation:", error);
    return new Response(JSON.stringify({ error: 'Erreur lors de la suppression', details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};