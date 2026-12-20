"use client"

import { useAuth } from "@workos-inc/authkit-nextjs/components"

import { signOutAction } from "@/app/auth/actions"
import { Button } from "@/components/ui/button"

export function NavAuth() {
  const { user, loading } = useAuth()

  if (loading) return null

  if (!user) {
    return (
      <Button nativeButton={false} render={<a href="/sign-in" />}>
        Sign in
      </Button>
    )
  }

  return (
    <div className="flex flex-col gap-2 text-sm">
      <span className="truncate text-center">{user.firstName} {user.lastName}</span>
      <form action={signOutAction}>
        <Button type="submit" variant="outline" className="w-full">
          Sign out
        </Button>
      </form>
    </div>
  )
}
