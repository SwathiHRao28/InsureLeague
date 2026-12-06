import { createClient } from "@/lib/supabase/server";

// Every admin Server Action calls this first: middleware guards the pages, but actions are
// plain POST endpoints and must check the session themselves.
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return user;
}
