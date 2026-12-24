import { getAdminPhotoCounts } from "../../../../lib/photos/admin";
import AdminDashboardContent from "./AdminDashboardContent";

export const instant = false;

export default async function AdminDashboardPage() {
  const counts = await getAdminPhotoCounts();
  return <AdminDashboardContent counts={counts} />;
}
