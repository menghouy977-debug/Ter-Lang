import { io } from "next/cache";
import { getAdminPhotoCounts } from "../../../../lib/photos/admin";
import { listAdminAlbums } from "../../../../lib/albums/admin";
import { getCambodiaYear } from "../../../../config/festivalThemes";
import { listAdminFestivalSchedules } from "../../../../lib/festivals/admin";
import AdminDashboardContent from "./AdminDashboardContent";

export const instant = false;

export default async function AdminDashboardPage() {
  await io();
  const calendarYear = getCambodiaYear(new Date());
  const [counts, albumData, festivalCalendar] = await Promise.all([
    getAdminPhotoCounts(),
    listAdminAlbums(),
    listAdminFestivalSchedules(calendarYear),
  ]);
  return (
    <AdminDashboardContent
      counts={counts}
      albums={albumData.albums}
      photos={albumData.photos}
      calendarYear={calendarYear}
      festivalSchedules={festivalCalendar.events}
      festivalCalendarError={festivalCalendar.error}
    />
  );
}
