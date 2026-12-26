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

const isUserAllowedPilotWithoutOrg = async (userId: string) => {
    const { data } = await dbClient
        .from('pilot_allowlist')
        .select('*')
        .eq('user_id', userId)
        .is('pilot_id', null)
        .maybeSingle();
    return !!data;
}

export const isUserSuperAdminCached = cache(isUserSuperAdmin)

export const isUserAllowedPilotWithoutOrgCached = cache(isUserAllowedPilotWithoutOrg)