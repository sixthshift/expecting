import { ModalContext } from "@sixthshift/design-system/modal";
import { type ReactNode, useContext } from "react";

/**
 * A form's buttons, placed one way everywhere. In a modal (a sheet, the "+",
 * the side panel) they sit at the bottom right, the main one last, furthest
 * right, with Cancel before it and anything extra (when, a choice, a note)
 * pushed to the left. On a page, where a form sits among other things, they
 * keep to the left under its fields, the main one first.
 */
export function FormActions({ primary, cancel, extra }: { primary: ReactNode; cancel?: ReactNode; extra?: ReactNode }) {
  const inModal = useContext(ModalContext) !== null;
  if (inModal) {
    return (
      <div className="flex flex-wrap items-center justify-end gap-2">
        {extra ? <div className="mr-auto flex flex-wrap items-center gap-2">{extra}</div> : null}
        {cancel}
        {primary}
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {primary}
      {cancel}
      {extra}
    </div>
  );
}
