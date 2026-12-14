import type { Metadata } from "next";
import { PreBidView } from "@/components/prebid/pre-bid-view";

export const metadata: Metadata = { title: "Pre-bid projects" };

export default function PreBidPage() {
  return <PreBidView />;
}
