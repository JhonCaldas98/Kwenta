// This route is intercepted by middleware.ts (authMiddleware with loginPath: '/api/login').
// The middleware reads the Firebase idToken from the Authorization header,
// exchanges it for a signed session cookie, and returns { success: true }.
//
// The client (login/page.tsx) must POST to this path with:
//   Authorization: Bearer <firebase-idToken>
//
// This file exists as a Next.js route registration but will not be reached
// during normal operation because the middleware responds first.

export async function POST() {
  return new Response(
    JSON.stringify({ error: 'Handled by middleware' }),
    { status: 500, headers: { 'content-type': 'application/json' } }
  )
}
