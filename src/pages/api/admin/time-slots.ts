import type { APIRoute } from 'astro';
import { and, asc, eq } from 'drizzle-orm';
import { getDrizzle } from '@lib/drizzle';
import { timeSlots } from '@lib/database/schema/timeSlots';
import { requireSession } from '@lib/auth';

export const prerender = false;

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
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const db = (await getDrizzle())!;
    const rows = await db
      .select()
      .from(timeSlots)
      .where(date ? eq(timeSlots.date, date) : undefined)
      .orderBy(asc(timeSlots.date), asc(timeSlots.startTime));
    return new Response(JSON.stringify(rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    const err = error as Error & { code?: string };
    console.error("Database error:", err);
    console.error('Erreur lors de la récupération des créneaux:', err);
    return new Response(JSON.stringify({ error: 'Erreur serveur', details: process.env.NODE_ENV === 'development' ? err.message : undefined }), {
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
    const { date, start_time, end_time, service_type, notes } = data as Record<string, any>;

    if (!date || !start_time || !end_time) {
      return new Response(JSON.stringify({ error: 'Date, heure de début et de fin requises' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const db = (await getDrizzle())!;
    // uniqueness check: date + start_time + end_time
    const existing = await db.select().from(timeSlots).where(and(
      eq(timeSlots.date, date),
      eq(timeSlots.startTime, start_time),
      eq(timeSlots.endTime, end_time)
    ));
    if (existing.length > 0) {
      return new Response(JSON.stringify({ error: 'Un créneau existe déjà pour cette date et heure' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const inserted = await db.insert(timeSlots).values({
      date,
      startTime: start_time,
      endTime: end_time,
      serviceType: service_type ?? null,
      notes: notes ?? null,
      isAvailable: 1,
    }).returning();

    return new Response(JSON.stringify(inserted[0]), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    const err = error as Error & { code?: string };
    console.error("Database error:", err);
    console.error('Erreur lors de la création du créneau:', err);
    if (err.code === '23505') {
      return new Response(JSON.stringify({ error: 'Un créneau existe déjà pour cette date et heure' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return new Response(JSON.stringify({ error: 'Erreur lors de la création', details: process.env.NODE_ENV === 'development' ? err.message : undefined }), {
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
    const { id, is_available, service_type, notes, reserved_by } = data as Record<string, any>;

    if (!id) {
      return new Response(JSON.stringify({ error: 'ID du créneau requis' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const db = (await getDrizzle())!;
    const existing = await db.select().from(timeSlots).where(eq(timeSlots.id, id));
    if (existing.length === 0) {
      return new Response(JSON.stringify({ error: 'Créneau non trouvé' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const updated = await db.update(timeSlots).set({
      isAvailable: is_available !== undefined ? is_available : existing[0].isAvailable,
      serviceType: service_type ?? existing[0].serviceType,
      notes: notes ?? existing[0].notes,
      reservedBy: reserved_by ?? existing[0].reservedBy,
      updatedAt: new Date().toISOString(),
    }).where(eq(timeSlots.id, id)).returning();

    return new Response(JSON.stringify(updated[0]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    const err = error as Error & { code?: string };
    console.error("Database error:", err);
    console.error('Erreur lors de la mise à jour du créneau:', err);
    return new Response(JSON.stringify({ error: 'Erreur lors de la mise à jour', details: process.env.NODE_ENV === 'development' ? err.message : undefined }), {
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
      return new Response(JSON.stringify({ error: 'ID requis' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const id = Number(idStr);
    const db = (await getDrizzle())!;
    const deleted = await db.delete(timeSlots).where(eq(timeSlots.id, id)).returning({ id: timeSlots.id });
    if (deleted.length === 0) {
      return new Response(JSON.stringify({ error: 'Créneau non trouvé' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return new Response(JSON.stringify({ success: true, message: 'Créneau supprimé' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    const err = error as Error & { code?: string };
    console.error("Database error:", err);
    console.error('Erreur lors de la suppression du créneau:', err);
    return new Response(JSON.stringify({ error: 'Erreur lors de la suppression', details: process.env.NODE_ENV === 'development' ? err.message : undefined }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};