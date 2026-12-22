import { getAlbums } from "@/lib/store";
import EventsAdmin from "@/components/admin/EventsAdmin";

export const metadata = { title: "Events" };

export default async function EventsAdminPage() {
  return <EventsAdmin albums={await getAlbums()} />;
}
