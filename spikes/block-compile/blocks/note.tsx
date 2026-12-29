import { Text } from "@astryxdesign/core/Text";
import { spacingVars } from "@astryxdesign/core/theme/tokens.stylex";
import * as stylex from "@stylexjs/stylex";

// Shares its padding class with the hero. The hero's rules must not undo paddingTop here.
const styles = stylex.create({ root: { padding: spacingVars["--spacing-4"], paddingTop: 48 } });

export default function Note({ text }: { text: string }) {
  return (
    <aside {...stylex.props(styles.root)}>
      <Text>{text}</Text>
    </aside>
  );
}
