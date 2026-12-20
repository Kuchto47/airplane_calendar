import { authkitProxy } from "@workos-inc/authkit-nextjs"

const redirectUri =
  process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_BRANCH_URL
    ? `https://${process.env.VERCEL_BRANCH_URL}/auth/callback`
    : undefined; // falls back to NEXT_PUBLIC_WORKOS_REDIRECT_URI

export default authkitProxy({ redirectUri })

// Run on all routes except static assets so withAuth() works everywhere
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
