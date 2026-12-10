import type { Metadata } from "next";
import { AdminConsole } from "@/components/Admin/AdminConsole";

export const metadata: Metadata = {
  title: "Manuscript Archivist | Sombit Biswas",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminConsole />;
}
