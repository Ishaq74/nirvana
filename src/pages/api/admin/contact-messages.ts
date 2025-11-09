import type { APIRoute } from 'astro';
import { and, desc, ilike, or, sql, eq } from 'drizzle-orm';
import { getDrizzle } from '@lib/drizzle';
import { contact as contactMessages } from '@lib/database/schema/contact';
import { requireSession } from '@lib/auth';

export const prerender = false;

// GET - List contact messages
export const GET: APIRoute = async ({ request, url }) => {
  try {
    const session = await requireSession(request.headers);
    if (!session) {
      return new Response(JSON.stringify({ error: 'Non autorisé' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }
    const db = (await getDrizzle())!;
    const searchParams = url.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const offset = (page - 1) * limit;

    const whereParts: any[] = [];
  if (status) whereParts.push(eq(contactMessages.status, status));
    if (search) {
      const term = `%${search}%`;
      whereParts.push(
        or(
          ilike(contactMessages.name, term),
          ilike(contactMessages.email, term),
          ilike(contactMessages.subject, term),
          ilike(contactMessages.message, term)
        )
      );
    }

    const whereExpr = whereParts.length ? and(...whereParts) : undefined;

    const messages = await db
      .select({
        id: contactMessages.id,
        name: contactMessages.name,
        email: contactMessages.email,
        phone: contactMessages.phone,
        subject: contactMessages.subject,
        message: contactMessages.message,
        status: contactMessages.status,
        created_at: contactMessages.created_at,
        updated_at: contactMessages.updated_at,
      })
      .from(contactMessages)
      .where(whereExpr)
      .orderBy(desc(contactMessages.created_at))
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)` })
      .from(contactMessages)
      .where(whereExpr ?? undefined);

    return new Response(
      JSON.stringify({
        success: true,
        messages,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error fetching contact messages:', error);
    return new Response(JSON.stringify({ 
      error: 'Erreur lors de la récupération des messages' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

// PUT - Update message status or add reply
export const PUT: APIRoute = async ({ request }) => {
  try {
  const session = await requireSession(request.headers, { role: 'admin' });
    if (!session) {
      return new Response(JSON.stringify({ error: 'Non autorisé' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }
    const db = (await getDrizzle())!;
    const data = await request.json();

    if (data.status) {
      const res = await db
        .update(contactMessages)
  .set({ status: data.status, updated_at: new Date().toISOString() })
        .where(eq(contactMessages.id, data.id))
        .returning({ id: contactMessages.id });
      if (res.length === 0) {
        return new Response(JSON.stringify({ error: 'Message non trouvé' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (data.reply) {
      const res = await db
        .update(contactMessages)
        .set({
          admin_reply: data.reply,
          replied_at: new Date().toISOString(),
          replied_by: data.repliedBy || 'Admin',
          status: 'replied',
          updated_at: new Date().toISOString(),
        })
        .where(eq(contactMessages.id, data.id))
        .returning({ id: contactMessages.id });
      if (res.length === 0) {
        return new Response(JSON.stringify({ error: 'Message non trouvé' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
      }
    }

    return new Response(JSON.stringify({ success: true, message: 'Message mis à jour avec succès' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Error updating contact message:', error);
    return new Response(JSON.stringify({ 
      error: 'Erreur lors de la mise à jour du message' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

// DELETE - Delete a contact message
export const DELETE: APIRoute = async ({ request }) => {
  try {
  const session = await requireSession(request.headers, { role: 'admin' });
    if (!session) {
      return new Response(JSON.stringify({ error: 'Non autorisé' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }
    const db = (await getDrizzle())!;
    const data = await request.json();
    const res = await db.delete(contactMessages).where(eq(contactMessages.id, data.id)).returning({ id: contactMessages.id });
    if (res.length === 0) {
      return new Response(JSON.stringify({ error: 'Message non trouvé' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(JSON.stringify({ success: true, message: 'Message supprimé avec succès' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Error deleting contact message:', error);
    return new Response(JSON.stringify({ 
      error: 'Erreur lors de la suppression du message' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};