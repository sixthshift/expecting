import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useCallback, useEffect } from "react";
import { useLayout } from "../../../../app/hooks/useLayout";

/**
 * On a private entry's page, held at the top as it scrolls: one tap (or Esc)
 * goes to Home, replacing the page in the history so Back doesn't return
 * to it. Home, not another site: it's always there, offline too, it opens
 * at once, and on a phone with the app it looks like nothing at all.
 */
export function QuickExit() {
  const navigate = useNavigate();
  const layout = useLayout();
  const exit = useCallback(() => navigate({ to: "/", replace: true }), [navigate]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") exit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exit]);

  return (
    <Card
      size="sm"
      variant="elevated"
      className="sticky top-[max(0.5rem,env(safe-area-inset-top))] desktop:top-[calc(var(--top-bar)+0.5rem)] z-content-sticky mb-4 flex items-center gap-3 rounded-xl"
    >
      <Muted as="p" className="flex-1">
        Nothing on this page is saved or shown on the other phone.{layout === "desktop" ? " Esc leaves it." : null}
      </Muted>
      <Button intent="brand" variant="solid" size="lg" className="shrink-0 rounded-full" onClick={exit}>
        <LogOut aria-hidden size={16} /> Quick exit
      </Button>
    </Card>
  );
}
