import { Button } from "@sixthshift/design-system/button";
import { Caption } from "@sixthshift/design-system/caption";
import { FormField } from "@sixthshift/design-system/form-field";
import { TextInput } from "@sixthshift/design-system/text-input";
import { type FormEvent, useState } from "react";
import { choosePassword } from "../../../../../api/rpc/people";
import { useAction } from "../../../../hooks/useAction";
import { useNewPassword } from "../../../auth/hooks/useNewPassword";

/** Your password: the one you have now asked first. */
export function ChangePassword() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [wrong, setWrong] = useState(false);
  const [done, setDone] = useState(false);
  const { password, check, fields } = useNewPassword();
  const [change, changing] = useAction(async () => {
    const result = await choosePassword({ data: { current, password } });
    if (result.ok) {
      setOpen(false);
      setDone(true);
    } else setWrong(true);
  });

  if (!open)
    return (
      <div className="flex flex-col gap-1">
        <Button variant="outline" className="self-start" onClick={() => setOpen(true)}>
          Change your password
        </Button>
        {done ? <Caption as="p">Changed. Your other phones and computers will ask for it.</Caption> : null}
      </div>
    );

  function submit(event: FormEvent) {
    event.preventDefault();
    if (check()) change();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-lg bg-bg-subtle p-3">
      <FormField label="Your password now" feedback={wrong ? { message: "That's not it.", intent: "danger" } : undefined}>
        <TextInput
          type="password"
          name="current"
          autoComplete="current-password"
          required
          value={current}
          onChange={(e) => {
            setCurrent(e.target.value);
            setWrong(false);
          }}
        />
      </FormField>
      {fields}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" intent="brand" loading={changing}>
          Change it
        </Button>
        <Button variant="outline" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
