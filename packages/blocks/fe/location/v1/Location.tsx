import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

type LocationProps = { title?: string; address: string; button: string };

export default function Location({ title, address, button }: LocationProps) {
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  return (
    <VStack as="section" gap={4} padding={6} maxWidth={960} hAlign="start" style={{ marginInline: "auto" }}>
      {title && <Heading level={2}>{title}</Heading>}
      <Text>{address}</Text>
      <Button label={button} href={url} target="_blank" />
    </VStack>
  );
}
