import type { Metadata } from "next";
import { FoiaView } from "@/components/foia/foia-view";

export const metadata: Metadata = { title: "FOIA requests" };

export default function FoiaPage() {
  return <FoiaView />;
}
