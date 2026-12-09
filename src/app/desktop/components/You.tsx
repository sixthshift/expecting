import { Body } from "@sixthshift/design-system/body";
import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { Popover } from "@sixthshift/design-system/popover";
import { Link } from "@tanstack/react-router";
import { Suspense, useState } from "react";
import { usePeopleQuery } from "../../../api/rpc/people";
import { logout } from "../../../api/rpc/session";
import { logOut } from "../../model/loggedOut";

/**
 * Whose session this is, last in the top bar: your initial, opening your name,
 * settings, and logging out on this computer, asked first. A computer is more
 * often shared than a phone, so handing it to the other of you is one click
 * away. Logging out everywhere stays in Settings.
 */
export function You() {
  const { data: me } = usePeopleQuery({ select: (people) => people.me });
  const [leaving, setLeaving] = useState(false);
  if (!me) return null;
  return (
    <Popover placement="bottom-end" onOpenChange={(open) => !open && setLeaving(false)}>
      <Popover.Trigger
        aria-label={`You're ${me.name}`}
        className="ml-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-bg-brand-subtle text-sm font-semibold text-fg-on-brand-subtle hover:bg-bg-brand-subtle-hovered"
      >
        {me.name.slice(0, 1).toUpperCase()}
      </Popover.Trigger>
      <Popover.Body aria-label="You" className="flex w-72 flex-col gap-3 p-4">
        <Muted as="p">
          Logged in as <span className="font-semibold text-fg-strong">{me.name}</span>
        </Muted>
        {leaving ? (
          <Suspense fallback={null}>
            <Leave onCancel={() => setLeaving(false)} />
          </Suspense>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Popover.Close asChild>
              <Link
                to="/settings"
                className="flex min-h-9 items-center rounded-md border border-border-normal px-3 text-sm text-fg-normal hover:bg-bg-subtle-hovered"
              >
                Settings
              </Link>
            </Popover.Close>
            <Button variant="outline" onClick={() => setLeaving(true)}>
              Log out
            </Button>
          </div>
        )}
      </Popover.Body>
    </Popover>
  );
}

/** Logging out here, once it's been asked: coming back takes your password. */
function Leave({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <Body>Log out on this computer? Coming back takes your password. Nothing is lost.</Body>
      <div className="flex flex-wrap gap-2">
        <Button intent="danger" onClick={() => logOut(logout)}>
          Yes, log out
        </Button>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
