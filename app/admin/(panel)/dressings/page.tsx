import { getDressings } from "@/lib/store";
import DressingsAdmin from "@/components/admin/DressingsAdmin";

export const metadata = { title: "Dressings" };

export default async function DressingsPage() {
  return <DressingsAdmin items={await getDressings()} />;
}
