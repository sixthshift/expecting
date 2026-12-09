import { DesignSystemProvider } from "@sixthshift/design-system/provider";
import { HeadContent, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LOCALE } from "../../lib/locale";
import { THEME_BOOT_SCRIPT } from "../../lib/theme";
import { LAYOUT_BOOT_SCRIPT } from "../model/layout";

/** On a phone, above the tab bar and left of the "+", as wide as the room between them, so a toast reads in a line or two. */
const TOASTS = "bottom-[calc(4.5rem+env(safe-area-inset-bottom))] mobile:right-20 mobile:left-4 mobile:translate-x-0 mobile:items-stretch desktop:bottom-6";

/** The HTML document every page is drawn in. */
export function Document({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the boot scripts below set data-expecting-theme,
    // data-theme and data-layout before React hydrates, so <html> differs from the shell on purpose.
    <html lang={LOCALE} suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed string of our own, not user content */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed string of our own, not user content */}
        <script dangerouslySetInnerHTML={{ __html: LAYOUT_BOOT_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="bg-(--expecting-page) text-fg-normal">
        {/* The design system's app-wide settings: its date and time components in
            Expecting's locale, and the toasts. */}
        <DesignSystemProvider locale={LOCALE} overlay={{ toastClassName: TOASTS }}>
          {children}
        </DesignSystemProvider>
        <Scripts />
      </body>
    </html>
  );
}
