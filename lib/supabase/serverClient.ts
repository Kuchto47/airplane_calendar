import "server-only";
import { createClient } from "@supabase/supabase-js";
import { Database } from "./database.types";

export const dbClient = createClient<Database>(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
);