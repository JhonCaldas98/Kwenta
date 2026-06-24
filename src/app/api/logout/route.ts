// This route is intercepted by middleware.ts (authMiddleware with logoutPath: '/api/logout').
// The middleware clears the session cookie and returns { success: true }.
//
// This file exists as a Next.js route registration but will not be reached
// during normal operation because the middleware responds first.

export async function POST() {
  return new Response(
    JSON.stringify({ error: 'Handled by middleware' }),
    { status: 500, headers: { 'content-type': 'application/json' } }
  )
}
