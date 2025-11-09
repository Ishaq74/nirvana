import type { APIRoute } from 'astro';
import { asc, eq } from 'drizzle-orm';
import { getDrizzle } from '@lib/drizzle';
import { parameters } from '@lib/database/schema/parameters';
import { requireSession } from '@lib/auth';

export const prerender = false;

// better-auth session check (DRY helper)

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
    const category = searchParams.get('category');

  const db = (await getDrizzle())!;
    const rows = await db
      .select()
      .from(parameters)
      .where(category ? eq(parameters.category, category) : undefined)
      .orderBy(asc(parameters.category), asc(parameters.key));

    return new Response(JSON.stringify(rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des paramètres:', error);
    return new Response(JSON.stringify({ error: 'Erreur serveur' }), {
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
    const { key, value } = data as { key?: string; value?: string };

    if (!key) {
      return new Response(JSON.stringify({ error: 'Clé de paramètre requise' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

  const db = (await getDrizzle())!;
    const updated = await db
      .update(parameters)
      .set({ value: value ?? '', updatedAt: new Date().toISOString() })
      .where(eq(parameters.key, key))
      .returning({ key: parameters.key });

    if (updated.length === 0) {
      return new Response(JSON.stringify({ error: 'Paramètre non trouvé' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ key, value, message: 'Paramètre mis à jour avec succès' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du paramètre:', error);
    return new Response(JSON.stringify({ error: 'Erreur lors de la mise à jour' }), {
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
    const { key, value, description, category } = data as {
      key?: string; value?: string; description?: string; category?: string;
    };

    if (!key || !category) {
      return new Response(JSON.stringify({ error: 'Clé et catégorie requises' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

  const db = (await getDrizzle())!;
    const inserted = await db
      .insert(parameters)
      .values({ key, value: value ?? '', description, category })
      .returning();

    const row = inserted[0];
    return new Response(JSON.stringify({ 
      id: row.id,
      key: row.key,
      value: row.value,
      description: row.description,
      category: row.category,
      message: 'Paramètre créé avec succès'
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Erreur lors de la création du paramètre:', error);
    // PostgreSQL unique violation
    if ((error as any).code === '23505') {
      return new Response(JSON.stringify({ error: 'Cette clé existe déjà' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return new Response(JSON.stringify({ error: 'Erreur lors de la création' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};