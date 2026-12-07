"use client";

import { usePathname } from "next/navigation";

/** Animates route content in on navigation (respects prefers-reduced-motion). */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="animate-fade-up">
      {children}
    </div>
  );
}
