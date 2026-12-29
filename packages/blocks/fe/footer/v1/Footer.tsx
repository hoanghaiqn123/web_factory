import { Divider } from "@astryxdesign/core/Divider";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

type FooterProps = { text: string; links?: { label: string; href: string }[] };

export default function Footer({ text, links = [] }: FooterProps) {
  return (
    <VStack as="footer" gap={4} padding={6}>
      <Divider />
      <HStack gap={4} wrap="wrap" justify="between">
        <Text type="supporting" color="secondary">
          {text}
        </Text>
        <HStack gap={4} wrap="wrap">
          {links.map(({ label, href }) => (
            <Link key={label} href={href} type="supporting" isStandalone>
              {label}
            </Link>
          ))}
        </HStack>
      </HStack>
    </VStack>
  );
}
