import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { PageTransition } from "@/components/site/page-transition";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { BRAND } from "@/lib/brand";
import "./globals.css";

// Poppins, as on aiesec.lk.
const poppins = Poppins({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: BRAND.name, template: `%s · ${BRAND.shortName}` },
  description: BRAND.tagline,
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${poppins.variable} h-full antialiased`}>
      <body className="relative flex min-h-full flex-col bg-[#f6f9fc]">
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
          style={{
            backgroundImage:
              "radial-gradient(at 20% 15%, rgba(103, 232, 249, 0.28) 0px, transparent 50%), radial-gradient(at 85% 25%, rgba(45, 212, 191, 0.25) 0px, transparent 50%), radial-gradient(at 50% 85%, rgba(186, 230, 253, 0.35) 0px, transparent 55%)",
          }}
        />
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
