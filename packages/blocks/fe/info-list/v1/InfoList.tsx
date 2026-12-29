import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { VStack } from "@astryxdesign/core/VStack";

type InfoListProps = { title?: string; items: { label: string; value: string; href?: string }[] };

export default function InfoList({ title, items }: InfoListProps) {
  return (
    <VStack as="section" gap={4} padding={6} maxWidth={960} style={{ marginInline: "auto" }}>
      {title && <Heading level={2}>{title}</Heading>}
      <MetadataList columns="single">
        {items.map(({ label, value, href }, index) => (
          <MetadataListItem key={index} label={label}>
            {href ? <Link href={href}>{value}</Link> : value}
          </MetadataListItem>
        ))}
      </MetadataList>
    </VStack>
  );
}
