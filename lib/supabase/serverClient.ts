import "server-only";
import { createClient } from "@supabase/supabase-js";

export const dbClient = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
);