import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { AiPanel } from "./components/AiPanel";
import { StyleGallery } from "./components/StyleGallery";

export function App() {
  return (
    <VStack as="main" gap={6} padding={6} maxWidth={720} style={{ marginInline: "auto" }}>
      <VStack gap={1}>
        <Heading level={1}>Web Factory</Heading>
        <Text color="secondary">Mô tả trang web bạn cần. AI chọn và ghép các khối có sẵn.</Text>
      </VStack>
      <AiPanel />
      <StyleGallery />
    </VStack>
  );
}
