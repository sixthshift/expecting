import { Body } from "@sixthshift/design-system/body";
import { Caption } from "@sixthshift/design-system/caption";
import type { ReactNode } from "react";
import { CopyLine } from "../../../../../components/CopyLine";
import { formatMoment } from "../../../../../lib/dates";

/** A link and its code, made on a tap, to copy and send. */
export function CodeLink({ path, code, expiresAt, children }: { path: string; code: string; expiresAt: string; children: ReactNode }) {
  const url = `${window.location.origin}${path}?code=${encodeURIComponent(code)}`;
  const until = formatMoment(expiresAt);
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-bg-subtle p-3">
      <Body>{children}</Body>
      <CopyLine text={url} className="bg-bg-normal" />
      <Caption as="p">
        Or the code, to type at {window.location.host}
        {path}: <span className="font-mono text-fg-strong">{code}</span>. Works once, until {until}.
      </Caption>
    </div>
  );
}
