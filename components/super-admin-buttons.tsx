import { createPilot } from "@/lib/serverActions/createPilot"
import { withAuth } from "@workos-inc/authkit-nextjs"
import { Button } from "./ui/button"
import { isUserSuperAdminCached } from "@/lib/supabase/serverCachedQueries"

export const SuperAdminButtons = async () => {
    const { user } = await withAuth()

    if (!user) return <></>

    const isSuperAdmin = await isUserSuperAdminCached(user.id)

    if (!isSuperAdmin) return <></>

    // TODO figure how many orgs do i have, only allow become pilot button if 0 orgs are there

    return (
        <div className="flex flex-col gap-2 text-sm">
            <form action={createPilot}>
                <Button type="submit" variant="outline" className="w-full">
                    Become a Pilot
                </Button>
            </form>
        </div>
    )
}