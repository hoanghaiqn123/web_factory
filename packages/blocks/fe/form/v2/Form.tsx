import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { DateInput } from "@astryxdesign/core/DateInput";
import { Heading } from "@astryxdesign/core/Heading";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { useState } from "react";
import type { ComponentProps, SubmitEvent } from "react";

type Field = { name: string; label: string; type: "text" | "email" | "tel" | "date" | "multiline"; required: boolean };
/** A day such as "2027-05-12". */
type IsoDate = ComponentProps<typeof DateInput>["value"];
type FormProps = {
  title?: string;
  fields: Field[];
  button: string;
  success: string;
  failure: string;
  status?: { ok: boolean };
  onSubmit?: (data: Record<string, string>) => Promise<void>;
};

export default function Form({ title, fields, button, success, failure, status, onSubmit }: FormProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [isSending, setIsSending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    setIsSending(true);
    setHasFailed(false);
    try {
      await onSubmit?.(Object.fromEntries(fields.map(({ name }) => [name, values[name] ?? ""])));
    } catch {
      setHasFailed(true);
    } finally {
      setIsSending(false);
    }
  };

  const isFailure = hasFailed || status?.ok === false;
  const isDone = !isSending && (isFailure || status?.ok === true);

  return (
    <VStack as="section" gap={4} padding={6} maxWidth={960} style={{ marginInline: "auto" }}>
      {title && <Heading level={2}>{title}</Heading>}
      <VStack as="form" gap={3} maxWidth={480} onSubmit={handleSubmit}>
        {fields.map(({ name, label, type, required }) => {
          const input = {
            label,
            htmlName: name,
            isRequired: required,
            value: values[name] ?? "",
            onChange: (value: string) => setValues((current) => ({ ...current, [name]: value })),
          };
          if (type === "multiline") return <TextArea key={name} rows={4} {...input} />;
          if (type !== "date") return <TextInput key={name} type={type} {...input} />;
          return (
            <DateInput
              key={name}
              {...input}
              value={(values[name] || undefined) as IsoDate}
              onChange={(value) => input.onChange(value ?? "")}
            />
          );
        })}
        <Button type="submit" variant="primary" label={button} isLoading={isSending} />
        {isDone && <Banner status={isFailure ? "error" : "success"} title={isFailure ? failure : success} />}
      </VStack>
    </VStack>
  );
}
