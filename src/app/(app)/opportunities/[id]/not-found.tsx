import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="px-4 pb-8 md:px-6">
      <div className="max-w-lg rounded-r6 bg-surface p-6 shadow-raise md:p-8">
        <SearchX size={20} strokeWidth={1.5} absoluteStrokeWidth className="text-text-2" />
        <h2 className="type-title-m mt-3 text-heading">We can&rsquo;t find that solicitation</h2>
        <p className="type-body mt-1 text-text-2">The link may be old, or the solicitation was withdrawn. Search the feed by solicitation number or title.</p>
        <div className="mt-4">
          <ButtonLink href="/opportunities" variant="primary">
            Back to opportunities
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
