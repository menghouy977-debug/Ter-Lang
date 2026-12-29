import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./server";
import { ADMIN_USER_ID } from "./constants";

export { ADMIN_USER_ID };

// React cache is request-scoped; every new server request still verifies the user.
export const getAdminContext = cache(async function getAdminContext() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    if (error.name === "AuthSessionMissingError" || error.status === 401) {
      return null;
    }
    throw new Error("Unable to verify the current Supabase user.", { cause: error });
  }

  if (!data.user || data.user.id !== ADMIN_USER_ID) {
    return null;
  }

  return { supabase, user: data.user };
});

export async function requireAdmin() {
  const context = await getAdminContext();
  if (!context) {
    redirect("/admin/login?reason=unauthorized");
  }
  return context;
}
