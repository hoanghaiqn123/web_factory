import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { useState } from "react";
import type { SubmitEvent } from "react";

type EmailFormProps = {
  label: string;
  button: string;
  success: string;
  failure: string;
  status?: { ok: boolean };
  onSubmit?: (data: { email: string }) => Promise<void>;
};

export default function EmailForm({ label, button, success, failure, status, onSubmit }: EmailFormProps) {
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    setIsSending(true);
    setHasFailed(false);
    try {
      await onSubmit?.({ email });
    } catch {
      setHasFailed(true);
    } finally {
      setIsSending(false);
    }
  };

  const isFailure = hasFailed || status?.ok === false;
  const isDone = !isSending && (isFailure || status?.ok === true);

  return (
    <VStack as="form" gap={3} padding={6} maxWidth={480} style={{ marginInline: "auto" }} onSubmit={handleSubmit}>
      <TextInput label={label} type="email" htmlName="email" autoComplete="email" isRequired value={email} onChange={setEmail} />
      <Button type="submit" variant="primary" label={button} isLoading={isSending} />
      {isDone && <Banner status={isFailure ? "error" : "success"} title={isFailure ? failure : success} />}
    </VStack>
  );
}
