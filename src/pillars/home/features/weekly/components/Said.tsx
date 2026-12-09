import { Muted } from "@sixthshift/design-system/muted";
export function Said({ body, who }: { body: string; who: string }) {
  return (
    <p className="border-l-2 border-border-brand pl-3 whitespace-pre-line text-fg-normal">
      {body}
      <Muted> — {who}</Muted>
    </p>
  );
}
