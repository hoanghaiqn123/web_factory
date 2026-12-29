import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

type FeatureGridProps = { title?: string; items: { title: string; text: string }[] };

export default function FeatureGrid({ title, items }: FeatureGridProps) {
  return (
    <VStack as="section" gap={4} padding={6} maxWidth={960} style={{ marginInline: "auto" }}>
      {title && <Heading level={2}>{title}</Heading>}
      <Grid columns={{ minWidth: 240 }} gap={4}>
        {items.map((item, index) => (
          <Card key={index}>
            <VStack gap={1}>
              <Heading level={3}>{item.title}</Heading>
              <Text color="secondary">{item.text}</Text>
            </VStack>
          </Card>
        ))}
      </Grid>
    </VStack>
  );
}
