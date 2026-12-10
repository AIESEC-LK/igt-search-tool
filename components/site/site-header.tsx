import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { MobileNav, NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function Wordmark() {
  return (
    // AIESEC logo clear space: 5mm on every side. The 4rem header leaves >5mm above and below the logo;
    // the left padding tops up the 1rem mobile page gutter, and the margin keeps 5mm before the divider.
    <Link href="/" className="group flex items-center rounded-md pl-[calc(5mm-1rem)] sm:pl-0" aria-label={`${BRAND.name}, home`}>
      <Image src="/brand/aiesec-logo.png" alt="AIESEC" width={1204} height={176} priority className="mr-[5mm] h-5 w-auto sm:h-6" />
      <div className="hidden items-center border-l border-border pl-4 sm:flex">
        <span className="mr-4 text-sm font-semibold text-ink transition-colors group-hover:text-primary">{BRAND.shortName}</span>
        <span aria-hidden className="mr-[5mm] h-6 w-px bg-border" />
        {/* Transparent PNG used as a mask so it takes the ink colour and follows the label's hover colour. */}
        <span
          role="img"
          aria-label="Sincerely Sri Lankan"
          className="block aspect-[3771/1526] h-8 bg-ink transition-colors group-hover:bg-primary"
          style={{
            mask: "url(/brand/Logo_Black.png) center / contain no-repeat",
            WebkitMask: "url(/brand/Logo_Black.png) center / contain no-repeat",
          }}
        />
      </div>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-3 z-40 mx-auto w-full max-w-[72rem] px-4 sm:px-6">
      <div className="glass-nav flex h-16 items-center justify-between gap-4 rounded-2xl px-4 sm:px-5">
        <Wordmark />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          <NavLinks />
          <Link
            href="/opportunities#search"
            className="ml-2 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
          >
            <Search className="size-4" aria-hidden />
            Search opportunities
          </Link>
          <ThemeToggle className="ml-1" />
        </nav>
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
