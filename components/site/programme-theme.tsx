"use client";

import { useLayoutEffect } from "react";
import type { Programme } from "@/types/domain";

/** Sets the site's colours for a programme: teal for Global Talent, orange for Global Teacher. Renders nothing. */
export function ProgrammeTheme({ programme }: { programme: Programme }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (programme === "talent") root.removeAttribute("data-programme");
    else root.setAttribute("data-programme", programme);
  }, [programme]);
  return null;
}
