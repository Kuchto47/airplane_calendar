import { cache } from "react";
import { isUserSuperAdmin } from "./queries";

export const isUserSuperAdminCached = cache(isUserSuperAdmin)