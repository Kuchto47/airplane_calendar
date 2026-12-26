import { cache } from "react";
import { dbClient } from "./serverClient";

const isUserSuperAdmin = async (userId: string): Promise<boolean> => {
    const { data } = await dbClient
        .from('super_admins')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()
    return !!data
}

export const isUserSuperAdminCached = cache(isUserSuperAdmin)

