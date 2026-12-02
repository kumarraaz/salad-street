import { readStore } from "@/lib/store";
import EnquiriesAdmin from "@/components/admin/EnquiriesAdmin";

export const metadata = { title: "Enquiries" };

export default async function EnquiriesPage() {
  const { enquiries } = await readStore();
  return <EnquiriesAdmin list={enquiries} />;
}
