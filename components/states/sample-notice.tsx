import { FlaskConical } from "lucide-react";

/** Shown on every data page while the site runs on sample listings. */
export function SampleNotice() {
  return (
    <div role="note" className="border-b border-[#e9d9b4] bg-[#fbf6ea] dark:border-[#4a3d1f] dark:bg-[#2a2312]">
      <p className="container-page flex items-start gap-2.5 py-2.5 text-sm text-ink sm:items-center">
        <FlaskConical className="mt-0.5 size-4 shrink-0 text-[#8a6417] sm:mt-0 dark:text-[#e0b85c]" aria-hidden />
        <span>
          <span className="font-semibold">Preview with sample opportunities.</span> Live listings from EXPA will appear here once they are
          connected.
        </span>
      </p>
    </div>
  );
}
