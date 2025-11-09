import type { APIRoute } from 'astro';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  // Deprecated: use better-auth routes instead
  return new Response(
    JSON.stringify({
      success: false,
      message: 'Deprecated endpoint. Please use /api/auth/* (better-auth) for authentication.'
    }),
    { status: 410, headers: { 'Content-Type': 'application/json' } }
  );
};

export const DELETE: APIRoute = async ({ request }) => {
  // Clear any legacy cookie if present and indicate deprecation
  return new Response(
    JSON.stringify({ success: true, message: 'Legacy admin session cleared. Use better-auth to sign out.' }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': 'admin-session=; HttpOnly; Path=/; Max-Age=0'
      }
    }
  );
};