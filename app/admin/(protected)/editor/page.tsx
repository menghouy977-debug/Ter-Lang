import { connection } from "next/server";
import { requireAdmin } from "../../../../lib/supabase/admin";
import { portraits } from "../../../../lib/site";
import Editor from "./Editor";

export const instant = false;
export default async function EditorPage() {
  // Wait for a real request before Supabase evaluates the session clock.
  await connection();
  const { user } = await requireAdmin();
  const { portrait, display_name } = user.user_metadata;
  return (
    <Editor
      name={String(display_name || "Admin")}
      avatar={portraits.includes(portrait) ? portrait : portraits[0]}
    />
  );
}
