import { Collapsible, CollapsibleGroup } from "@astryxdesign/core/Collapsible";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

type FaqProps = { title?: string; items: { question: string; answer: string }[] };

export default function Faq({ title, items }: FaqProps) {
  return (
    <VStack as="section" gap={4} padding={6} maxWidth={960} style={{ marginInline: "auto" }}>
      {title && <Heading level={2}>{title}</Heading>}
      <CollapsibleGroup type="multiple" hasDividers>
        {items.map(({ question, answer }, index) => (
          <Collapsible key={index} value={String(index)} trigger={question}>
            <Text as="p" color="secondary">
              {answer}
            </Text>
          </Collapsible>
        ))}
      </CollapsibleGroup>
    </VStack>
  );
}
