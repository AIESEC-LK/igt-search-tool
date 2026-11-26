import { FlaskConical } from "lucide-react";

/** Shown on every data page while the site runs on sample listings. */
export function SampleNotice() {
  return (
    <div role="note" className="border-b border-[#e9d9b4] bg-[#fbf6ea]">
      <p className="container-page flex items-start gap-2.5 py-2.5 text-sm text-ink sm:items-center">
        <FlaskConical className="mt-0.5 size-4 shrink-0 text-[#8a6417] sm:mt-0" aria-hidden />
        <span>
          <span className="font-semibold">Preview with sample internships.</span> Live listings from EXPA will appear here once they are
          connected.
        </span>
      </p>
    </div>
  );
}
