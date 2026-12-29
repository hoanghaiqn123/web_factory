import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { AiPanel } from "./components/AiPanel";

export function App() {
  return (
    <VStack as="main" gap={6} padding={6} maxWidth={720} style={{ marginInline: "auto" }}>
      <VStack gap={1}>
        <Heading level={1}>Web Factory</Heading>
        <Text color="secondary">Chọn model AI và gửi thử một câu để kiểm tra kết nối.</Text>
      </VStack>
      <AiPanel />
    </VStack>
  );
}
