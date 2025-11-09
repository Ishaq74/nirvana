import type { APIRoute } from 'astro';
import { and, desc, eq } from 'drizzle-orm';
import { getDrizzle } from '@lib/drizzle';
import { invoices } from '@lib/database/schema/invoices';
import { reservations } from '@lib/database/schema/reservations';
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
  const db = (await getDrizzle())!;
    const rows = await db
      .select({
        id: invoices.id,
        invoiceNumber: invoices.invoiceNumber,
        customerName: invoices.customerName,
        customerEmail: invoices.customerEmail,
        serviceName: invoices.serviceName,
        amount: invoices.amount,
        dueDate: invoices.dueDate,
        status: invoices.status,
        paidAmount: invoices.paidAmount,
        paymentMethod: invoices.paymentMethod,
        paymentIntentId: invoices.paymentIntentId,
        notes: invoices.notes,
        createdAt: invoices.createdAt,
        reservationId: invoices.reservationId,
        reservationName: reservations.name,
        reservationEmail: reservations.email,
      })
      .from(invoices)
      .leftJoin(reservations, eq(invoices.reservationId, reservations.id))
      .orderBy(desc(invoices.createdAt));

    return new Response(JSON.stringify(rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des factures:', error);
    return new Response(JSON.stringify({ error: 'Erreur serveur' }), {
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
    const {
      reservation_id,
      customer_name,
      customer_email,
      service_name,
      amount,
      due_date,
      notes,
    } = data as Record<string, any>;

    if (!customer_name || !customer_email || !service_name || !amount) {
      return new Response(JSON.stringify({ error: 'Informations client et service requises' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const now = new Date();
    const invoiceNumber = `INV-${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}-${Date.now().toString().slice(-6)}`;

  const db = (await getDrizzle())!;
    const inserted = await db.insert(invoices).values({
      reservationId: reservation_id ?? null,
      invoiceNumber,
      customerName: customer_name,
      customerEmail: customer_email,
      serviceName: service_name,
      amount,
      dueDate: due_date ?? null,
      notes: notes ?? null,
    }).returning();

    const row = inserted[0];
    return new Response(JSON.stringify(row), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Erreur lors de la création de la facture:', error);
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
    const { id, status, paid_amount, payment_method, payment_intent_id, notes } = data as Record<string, any>;

    if (!id) {
      return new Response(JSON.stringify({ error: 'ID de facture requis' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

  const db = (await getDrizzle())!;
    const existing = await db.select().from(invoices).where(eq(invoices.id, id));
    if (existing.length === 0) {
      return new Response(JSON.stringify({ error: 'Facture non trouvée' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const current = existing[0];

    let finalStatus = status ?? current.status;
    if (paid_amount !== undefined) {
      const totalAmount = Number(current.amount);
      const paidAmount = Number(paid_amount);
      if (paidAmount >= totalAmount) finalStatus = 'paid';
      else if (paidAmount > 0) finalStatus = 'partially_paid';
      else finalStatus = 'pending';
    }

    const updated = await db.update(invoices).set({
      status: finalStatus,
      paidAmount: paid_amount !== undefined ? paid_amount : current.paidAmount,
      paymentMethod: payment_method ?? current.paymentMethod,
      paymentIntentId: payment_intent_id ?? current.paymentIntentId,
      notes: notes !== undefined ? notes : current.notes,
      updatedAt: new Date().toISOString(),
    }).where(eq(invoices.id, id)).returning();

    return new Response(JSON.stringify(updated[0]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la facture:', error);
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
    const idStr = searchParams.get('id');
    if (!idStr) {
      return new Response(JSON.stringify({ error: 'ID requis' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const id = Number(idStr);
  const db = (await getDrizzle())!;
    const deleted = await db.delete(invoices).where(eq(invoices.id, id)).returning({ id: invoices.id });
    if (deleted.length === 0) {
      return new Response(JSON.stringify({ error: 'Facture non trouvée' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return new Response(JSON.stringify({ success: true, message: 'Facture supprimée' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la facture:', error);
    return new Response(JSON.stringify({ error: 'Erreur lors de la suppression' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};