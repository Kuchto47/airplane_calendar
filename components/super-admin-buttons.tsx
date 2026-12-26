import { createPilot } from "@/lib/serverActions/createPilot"
import { withAuth } from "@workos-inc/authkit-nextjs"
import { Button } from "./ui/button"
import { isUserAllowedPilotWithoutOrgCached, isUserSuperAdminCached } from "@/lib/supabase/serverCachedQueries"

export const SuperAdminButtons = async () => {
    const { user } = await withAuth()

    if (!user) return <></>

    const isSuperAdmin = await isUserSuperAdminCached(user.id)

    if (!isSuperAdmin) return <></>

    const isAllowedToBecomeAPilot = await isUserAllowedPilotWithoutOrgCached(user.id)

    return (
        <div className="flex flex-col gap-2 text-sm">
            {isAllowedToBecomeAPilot ? (
                <form action={createPilot}>
                    <Button type="submit" variant="outline" className="w-full">
                        Become a Pilot
                    </Button>
                </form>
                )
            : <></>}
        </div>
    )
}