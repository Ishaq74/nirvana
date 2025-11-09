import type { APIRoute } from 'astro';
import { and, asc, desc, eq } from 'drizzle-orm';
import { getDrizzle } from '@lib/drizzle';
import { gallery as galleryTable } from '@lib/database/schema/gallery';
import { requireSession } from '@lib/auth';

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  try {
    const session = await requireSession(request.headers);
    if (!session) {
      return new Response(JSON.stringify({ error: 'Non autorisé' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }
    const searchParams = new URLSearchParams(url.search);
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');
    const db = (await getDrizzle())!;
    const conditions = [] as any[];
    if (category && category !== 'all') conditions.push(eq(galleryTable.category, category));
    if (featured === 'true') conditions.push(eq(galleryTable.is_featured, 1));
    const rows = await db
      .select()
      .from(galleryTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(asc(galleryTable.sort_order), desc(galleryTable.created_at));
    const data = rows.map((item) => ({
      ...item,
      images: item.images ? JSON.parse(item.images as unknown as string) : [],
      is_featured: Boolean(item.is_featured),
    }));
    return new Response(JSON.stringify({ success: true, data }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Error fetching gallery items:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to fetch gallery items'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
  const session = await requireSession(request.headers, { role: 'editor' });
    if (!session) {
      return new Response(JSON.stringify({ error: 'Non autorisé' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }
    const db = (await getDrizzle())!;
    const data = await request.json();
    const {
      slug,
      title,
      description,
      category,
      service_id,
      images,
      featured_image,
      is_featured,
      sort_order
    } = data;

    // Validate required fields
    if (!slug || !title || !category || !featured_image) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Missing required fields'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const inserted = await db
      .insert(galleryTable)
      .values({
        id: data.id ?? undefined,
        slug,
        title,
        description: description || '',
        category,
        service_id: service_id || null,
        images: JSON.stringify(images || [featured_image]),
        featured_image,
        is_featured: is_featured ? 1 : 0,
        sort_order: sort_order || 0,
      })
      .returning();
    return new Response(JSON.stringify({ success: true, data: inserted[0] }), { status: 201, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Error creating gallery item:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error && error.message.includes('UNIQUE constraint failed') 
        ? 'A gallery item with this slug already exists'
        : 'Failed to create gallery item'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
  const session = await requireSession(request.headers, { role: 'editor' });
    if (!session) {
      return new Response(JSON.stringify({ error: 'Non autorisé' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }
    const db = (await getDrizzle())!;
    const data = await request.json();
    const {
      id,
      slug,
      title,
      description,
      category,
      service_id,
      images,
      featured_image,
      is_featured,
      sort_order
    } = data;

    if (!id) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Gallery item ID is required'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const updated = await db
      .update(galleryTable)
      .set({
        slug,
        title,
        description: description || '',
        category,
        service_id: service_id || null,
        images: JSON.stringify(images || [featured_image]),
        featured_image,
        is_featured: is_featured ? 1 : 0,
        sort_order: sort_order || 0,
        updated_at: new Date().toISOString(),
      })
      .where(eq(galleryTable.id, id))
      .returning();

    if (updated.length === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Gallery item not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      success: true,
      data: updated[0]
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error updating gallery item:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to update gallery item'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const DELETE: APIRoute = async ({ request, url }) => {
  try {
  const session = await requireSession(request.headers, { role: 'editor' });
    if (!session) {
      return new Response(JSON.stringify({ error: 'Non autorisé' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }
    const db = (await getDrizzle())!;
    const searchParams = new URLSearchParams(url.search);
    const id = searchParams.get('id');

    if (!id) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Gallery item ID is required'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const deleted = await db.delete(galleryTable).where(eq(galleryTable.id, Number(id))).returning({ id: galleryTable.id });
    if (deleted.length === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Gallery item not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      success: true,
      message: 'Gallery item deleted successfully',
      id: deleted[0].id
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error deleting gallery item:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to delete gallery item'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
 