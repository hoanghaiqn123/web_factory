import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

type Plan = { name: string; price: string; includes?: string[]; button?: string; href?: string };
type PricingProps = { title?: string; plans: Plan[] };

export default function Pricing({ title, plans }: PricingProps) {
  return (
    <VStack as="section" gap={4} padding={6} maxWidth={960} style={{ marginInline: "auto" }}>
      {title && <Heading level={2}>{title}</Heading>}
      <Grid columns={{ minWidth: 240 }} gap={4}>
        {plans.map(({ name, price, includes = [], button, href }, index) => (
          <Card key={index} padding={5}>
            <VStack gap={3} hAlign="start">
              <Heading level={3}>{name}</Heading>
              <Text size="xl" weight="semibold">
                {price}
              </Text>
              {includes.length > 0 && (
                <VStack as="ul" gap={1} style={{ margin: 0, paddingInlineStart: "1.2em" }}>
                  {includes.map((text, line) => (
                    <li key={line}>
                      <Text>{text}</Text>
                    </li>
                  ))}
                </VStack>
              )}
              {button && href && <Button label={button} href={href} />}
            </VStack>
          </Card>
        ))}
      </Grid>
    </VStack>
  );
}
