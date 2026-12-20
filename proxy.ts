import { authkitProxy } from "@workos-inc/authkit-nextjs"

export default authkitProxy()

// Run on all routes except static assets so withAuth() works everywhere
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
