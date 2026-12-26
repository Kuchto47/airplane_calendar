import { dbClient } from "./serverClient"

export const isUserSuperAdmin = async (userExternalId: string | null): Promise<boolean> => {
    const { data, error } = await dbClient.from('super_admins').select('*').eq('user_id', userExternalId ?? '')
    if (error) return false
    return data.entries.length === 1
}

export const getAllPilots = () => {
    return dbClient.from('pilot').select('*')
}