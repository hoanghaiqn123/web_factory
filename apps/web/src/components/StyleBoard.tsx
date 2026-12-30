import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import type { Style } from "@web-factory/schema";
import { StyleProvider } from "@web-factory/styles";
import { useState } from "react";

/** Samples of the components that blocks are made of, in one style. */
export function StyleBoard({ style }: { style: Style }) {
  const [email, setEmail] = useState("");
  return (
    <StyleProvider style={style}>
      <VStack gap={4} padding={5}>
        <VStack gap={1}>
          <Heading level={2}>{style.name}</Heading>
          <Text color="secondary">Thiết kế đẹp bắt đầu từ sự nhất quán.</Text>
        </VStack>
        <HStack gap={2} role="img" aria-label="Bảng màu">
          {Object.entries(style.colors).map(([name, color]) => (
            <span
              key={name}
              title={`${name} ${color}`}
              style={{ width: 32, height: 32, background: color, border: "1px solid var(--color-border-emphasized)", borderRadius: "var(--radius-element)" }}
            />
          ))}
        </HStack>
        <Card padding={4} elevation="med">
          <VStack gap={3}>
            <HStack gap={2} align="center">
              <Heading level={3}>Thẻ nội dung</Heading>
              <Badge label="Mới" />
            </HStack>
            <TextInput label="Email" value={email} onChange={setEmail} placeholder="ban@vidu.com" />
            <HStack gap={2}>
              <Button variant="primary" label="Đăng ký" />
              <Button variant="secondary" label="Tìm hiểu" />
            </HStack>
          </VStack>
        </Card>
      </VStack>
    </StyleProvider>
  );
}
