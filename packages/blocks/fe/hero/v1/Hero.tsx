import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { colorVars, spacingVars } from "@astryxdesign/core/theme/tokens.stylex";
import * as stylex from "@stylexjs/stylex";

type HeroProps = { title: string; subtitle?: string; align: "start" | "center" };

const styles = stylex.create({
  root: {
    backgroundColor: colorVars["--color-background-surface"],
    paddingBlock: { default: spacingVars["--spacing-12"], "@media (max-width: 600px)": spacingVars["--spacing-8"] },
    paddingInline: spacingVars["--spacing-6"],
  },
  start: { textAlign: "start" },
  center: { textAlign: "center" },
});

export default function Hero({ title, subtitle, align }: HeroProps) {
  return (
    <header {...stylex.props(styles.root, styles[align])}>
      <VStack gap={2} hAlign={align}>
        <Heading level={1}>{title}</Heading>
        {subtitle && <Text color="secondary">{subtitle}</Text>}
      </VStack>
    </header>
  );
}
