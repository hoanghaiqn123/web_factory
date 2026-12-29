import { Text } from "@astryxdesign/core/Text";
import type { GenerateResponseDto } from "@web-factory/api/dtos";

export function TokenUsage({ usage }: { usage: GenerateResponseDto["usage"] }) {
  return (
    <Text type="supporting" color="secondary" hasTabularNumbers>
      Token vào: {usage.inputTokens} · đọc cache: {usage.cacheReadTokens} · ghi cache: {usage.cacheWriteTokens} · ra:{" "}
      {usage.outputTokens}
    </Text>
  );
}
