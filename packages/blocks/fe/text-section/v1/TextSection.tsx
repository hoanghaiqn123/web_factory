import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

type TextSectionProps = { title: string; text: string; button?: string; href?: string };

export default function TextSection({ title, text, button, href }: TextSectionProps) {
  return (
    <VStack as="section" gap={4} padding={6} maxWidth={960} hAlign="start" style={{ marginInline: "auto" }}>
      <Heading level={2}>{title}</Heading>
      {text.split(/\n\s*\n/).map((paragraph, index) => (
        <Text key={index} as="p" style={{ whiteSpace: "pre-line", maxWidth: "65ch" }}>
          {paragraph}
        </Text>
      ))}
      {button && href && <Button label={button} href={href} variant="primary" />}
    </VStack>
  );
}
