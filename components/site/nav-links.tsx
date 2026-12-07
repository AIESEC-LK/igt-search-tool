"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/opportunities", label: "Internships" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks() {
  const pathname = usePathname();
  return (
    <div className="flex items-center gap-1 rounded-xl bg-slate-100/80 p-1">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={isActive(pathname, link.href) ? "page" : undefined}
          className={cn(
            "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-200",
            isActive(pathname, link.href)
              ? "bg-white text-[#067a80] shadow-sm"
              : "text-slate-600 hover:text-slate-900",
          )}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-muted md:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" aria-hidden />
      </SheetTrigger>
      <SheetContent side="right" className="w-[85vw] max-w-sm bg-white">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="font-heading text-lg">Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Main" className="flex flex-col gap-1 px-3">
          <Link
            href="/opportunities#search"
            onClick={() => setOpen(false)}
            className="mb-2 flex h-12 items-center gap-3 rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground"
          >
            <Search className="size-4" aria-hidden />
            Search internships
          </Link>
          {[{ href: "/", label: "Home" }, ...LINKS].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(pathname, link.href) && (link.href !== "/" || pathname === "/") ? "page" : undefined}
              className={cn(
                "flex h-12 items-center rounded-xl px-4 text-base font-medium text-ink hover:bg-muted",
                (link.href === "/" ? pathname === "/" : isActive(pathname, link.href)) && "bg-muted",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
