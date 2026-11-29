import { Button } from "@sixthshift/design-system/button";
import { Modal } from "@sixthshift/design-system/modal";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FormActions } from "../../src/components/FormActions";

afterEach(cleanup);

function actions() {
  return (
    <FormActions
      primary={<Button type="submit">Keep it</Button>}
      cancel={<Button type="button">Cancel</Button>}
      extra={<Button type="button">Today, now · Change</Button>}
    />
  );
}

/** The buttons' names, in the order they're drawn (and tabbed through). */
const order = () => screen.getAllByRole("button", { name: /Keep it|Cancel|Change/ }).map((b) => b.textContent);

describe("FormActions", () => {
  it("in a modal: at the bottom right, the extra pushed left, Cancel, then the main one last", () => {
    render(
      <Modal aria-label="Add">
        <Modal.Body>{actions()}</Modal.Body>
      </Modal>
    );
    expect(order()).toEqual(["Today, now · Change", "Cancel", "Keep it"]);
    expect(screen.getByRole("button", { name: "Keep it" }).parentElement?.className).toContain("justify-end");
  });

  it("on a page: to the left under the fields, the main one first", () => {
    render(actions());
    expect(order()).toEqual(["Keep it", "Cancel", "Today, now · Change"]);
    expect(screen.getByRole("button", { name: "Keep it" }).parentElement?.className).not.toContain("justify-end");
  });
});
