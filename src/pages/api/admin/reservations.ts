import type { APIRoute } from 'astro';
import { desc, eq } from 'drizzle-orm';
import { getDrizzle } from '@lib/drizzle';
import { reservations as reservationsTable } from '@lib/database/schema/reservations';
import { requireSession } from '@lib/auth';

export const prerender = false;

// Centralized auth helper is used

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
    const rows = await db.select().from(reservationsTable).orderBy(desc(reservationsTable.created_at));
    return new Response(JSON.stringify(rows), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Erreur serveur' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const session = await requireSession(request.headers, { role: 'admin' });
    if (!session) {
      return new Response(JSON.stringify({ error: 'Non autorisé' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const data = await request.json();
    const db = (await getDrizzle())!;
    const inserted = await db.insert(reservationsTable).values({
      id: data.id ?? undefined,
      name: data.name,
      email: data.email,
      phone: data.phone,
      service_type: data.service_type,
      service_name: data.service_name,
      preferred_date: data.preferred_date,
      preferred_time: data.preferred_time,
      message: data.message,
      status: data.status || 'pending',
    }).returning();

    return new Response(JSON.stringify(inserted[0]), { status: 201, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Erreur lors de la création' }), {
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
    const updated = await db.update(reservationsTable).set({
      name: data.name,
      email: data.email,
      phone: data.phone,
      service_type: data.service_type,
      service_name: data.service_name,
      preferred_date: data.preferred_date,
      preferred_time: data.preferred_time,
      message: data.message,
      status: data.status,
      updated_at: new Date().toISOString(),
    }).where(eq(reservationsTable.id, data.id)).returning();

    return new Response(JSON.stringify(updated[0]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Erreur lors de la mise à jour' }), {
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
    await db.delete(reservationsTable).where(eq(reservationsTable.id, Number(id)));
    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Erreur lors de la suppression' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};