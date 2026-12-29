import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";

type NavBarProps = { name: string; links: { label: string; href: string }[] };

export default function NavBar({ name, links }: NavBarProps) {
  return (
    <HStack as="nav" gap={4} padding={4} wrap="wrap" justify="between" align="center">
      <Text weight="semibold">{name}</Text>
      <HStack gap={4} wrap="wrap">
        {links.map(({ label, href }) => (
          <Link key={label} href={href} isStandalone>
            {label}
          </Link>
        ))}
      </HStack>
    </HStack>
  );
}
