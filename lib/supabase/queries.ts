import { dbClient } from "./serverClient"

export const getAllPilots = () => {
    return dbClient.from('pilot').select('*')
}