import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { colorVars, spacingVars } from "@astryxdesign/core/theme/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

type HeroProps = { title: string; action?: string };

const enter = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });

const styles = stylex.create({
  root: {
    padding: spacingVars["--spacing-4"],
    paddingTop: { default: 40, "@media (max-width: 600px)": 24 },
    backgroundColor: { default: colorVars["--color-background-surface"], ":hover": colorVars["--color-overlay-hover"] },
    animationName: { default: enter, "@media (prefers-reduced-motion: reduce)": "none" },
    animationDuration: "0.2s",
  },
  wide: (width: number) => ({ maxWidth: width }),
});

export default function Hero({ title, action = "Bấm" }: HeroProps) {
  const [count, setCount] = useState<number>(0);
  return (
    <section {...stylex.props(styles.root, styles.wide(700))}>
      <Heading level={1}>{title}</Heading>
      <Button label={`${action}: ${count}`} variant="primary" onClick={() => setCount((value) => value + 1)} />
    </section>
  );
}
