import { signOutAction } from "@/app/auth/actions"
import { Button } from "@/components/ui/button"
import { isUserSuperAdminCached } from "@/lib/supabase/serverCachedQueries"
import { withAuth } from "@workos-inc/authkit-nextjs"

export async function NavAuth() {
  const { user } = await withAuth()

  if (!user) {
    return (
      <Button nativeButton={false} render={<a href="/sign-in" />}>
        Sign in
      </Button>
    )
  }

  const isSuperAdmin = await isUserSuperAdminCached(user.externalId)

  return (
    <div className="flex flex-col gap-2 text-sm">
      <span className="truncate text-center">{user.firstName} {user.lastName} ({isSuperAdmin ? 'SuperAdmin' : ''})</span>
      <form action={signOutAction}>
        <Button type="submit" variant="outline" className="w-full">
          Sign out
        </Button>
      </form>
    </div>
  )
}
