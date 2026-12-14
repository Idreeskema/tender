import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="px-4 pb-8 md:px-6 md:pb-10">
      <div className="max-w-lg rounded-r4 border border-border bg-surface p-6 shadow-card">
        <SearchX size={20} strokeWidth={1.5} absoluteStrokeWidth className="text-text-2" aria-hidden />
        <h2 className="type-title-m mt-3 text-heading">We can&rsquo;t find that FOIA request</h2>
        <p className="type-body mt-1 text-text-2">The link may be old, or the request was removed. Go back to the list to see every request.</p>
        <div className="mt-4">
          <ButtonLink href="/foia" variant="primary">
            Back to FOIA requests
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
