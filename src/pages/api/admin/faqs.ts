import type { APIRoute } from 'astro';
import { asc, eq } from 'drizzle-orm';
import { getDrizzle } from '@lib/drizzle';
import { faqs } from '@lib/database/schema/faqs';
import { requireSession } from '@lib/auth';

export const prerender = false;

// DRY session helper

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
    const rows = await db.select().from(faqs).where(eq(faqs.is_active, 1)).orderBy(asc(faqs.sort_order), asc(faqs.id));
    return new Response(JSON.stringify(rows), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Error fetching FAQs:', error);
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
    const inserted = await db.insert(faqs).values({
      question: data.question,
      answer: data.answer,
      category: data.category || 'general',
      sort_order: data.sort_order || 0,
      is_active: data.is_active !== undefined ? data.is_active : 1,
    }).returning();
    return new Response(JSON.stringify(inserted[0]), { status: 201, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Error creating FAQ:', error);
    return new Response(JSON.stringify({ 
      error: 'Erreur lors de la création', 
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined 
    }), {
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
    const updated = await db.update(faqs).set({
      question: data.question,
      answer: data.answer,
      category: data.category,
      sort_order: data.sort_order,
      is_active: data.is_active,
      updated_at: new Date().toISOString(),
    }).where(eq(faqs.id, data.id)).returning();
    return new Response(JSON.stringify(updated[0]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Error updating FAQ:', error);
    return new Response(JSON.stringify({ 
      error: 'Erreur lors de la mise à jour', 
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined 
    }), {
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
    const idStr = searchParams.get('id');
    if (!idStr) {
      return new Response(JSON.stringify({ error: 'ID requis' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    const id = Number(idStr);
    const db = (await getDrizzle())!;
    const deleted = await db.delete(faqs).where(eq(faqs.id, id)).returning({ id: faqs.id });
    if (deleted.length === 0) {
      return new Response(JSON.stringify({ error: 'FAQ non trouvée' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(JSON.stringify({ success: true, id: deleted[0].id }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Error deleting FAQ:', error);
    return new Response(JSON.stringify({ 
      error: 'Erreur lors de la suppression', 
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};