import { Button } from "@sixthshift/design-system/button";
import { Caption } from "@sixthshift/design-system/caption";
import { FormField } from "@sixthshift/design-system/form-field";
import { TextInput } from "@sixthshift/design-system/text-input";
import { getRouteApi } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { login, useAccessQuery } from "../../../../../api/rpc/session";
import { Choice } from "../../../../../components/Choice";
import { usePending } from "../../../../hooks/usePending";
import { useEnter } from "../../hooks/useEnter";
import { LOCKED } from "../../model/labels";

const route = getRouteApi("/login");

const errors = {
  wrong: "That's not the password.",
  locked: LOCKED,
  unknown: "That person isn't here any more.",
} as const;

/** Which of you, then your password. */
export function LoginForm() {
  const { next } = route.useSearch();
  const { data: access } = useAccessQuery();
  const enter = useEnter();
  const [personId, setPersonId] = useState<string | undefined>(access.people.length === 1 ? access.people[0]!.id : undefined);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<keyof typeof errors | null>(null);
  const [pending, run] = usePending();
  const person = access.people.find((p) => p.id === personId);

  async function logIn(id: string, typed: string) {
    await run(async () => {
      const result = await login({ data: { personId: id, password: typed, next } });
      if (result.ok) {
        enter(result.next);
        return;
      }
      setError(result.error);
      setPassword("");
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!person) return;
    logIn(person.id, password);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      {access.people.length > 1 ? (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-sm font-medium text-fg-normal">Who's this?</legend>
          {access.people.map((p) => (
            <Choice
              key={p.id}
              chosen={p.id === personId}
              onClick={() => {
                setPersonId(p.id);
                setError(null);
              }}
            >
              I'm {p.name}
            </Choice>
          ))}
        </fieldset>
      ) : null}
      {person ? (
        <>
          <FormField label="Password" feedback={error ? { message: errors[error], intent: "danger" } : undefined}>
            <TextInput
              type="password"
              name="password"
              autoComplete="current-password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </FormField>
          <Button type="submit" intent="brand" className="self-start" loading={pending}>
            Log in
          </Button>
          <Caption as="p">Forgotten it? The other of you can make you a link to choose a new one, in Settings.</Caption>
        </>
      ) : null}
    </form>
  );
}
