import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { VStack } from "@astryxdesign/core/VStack";
import type { GenerateResponseDto } from "@web-factory/api/dtos";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { useGenerate } from "../api/ai";
import type { ModelChoice } from "../lib/model-choice";

const STOP_NOTICES: Record<GenerateResponseDto["stopReason"], string | undefined> = {
  completed: undefined,
  max_tokens: "Câu trả lời bị cắt vì đạt giới hạn token.",
  refused: "Model từ chối trả lời yêu cầu này.",
  other: "Model dừng giữa chừng.",
};

export function PromptTester({ choice }: { choice: ModelChoice }) {
  const [prompt, setPrompt] = useState("");
  const { mutate, data, error, isPending } = useGenerate();

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    mutate({ ...choice, messages: [{ role: "user", content: prompt.trim() }] });
  };

  return (
    <VStack gap={4}>
      <VStack as="form" gap={3} hAlign="start" onSubmit={handleSubmit}>
        <TextArea label="Câu hỏi" value={prompt} onChange={setPrompt} rows={3} width="100%" />
        <Button type="submit" variant="primary" label="Gửi thử" isLoading={isPending} isDisabled={!prompt.trim()} />
      </VStack>
      {error && <Banner status="error" title="Không gọi được model" description={error.message} />}
      {data && <Answer answer={data} />}
    </VStack>
  );
}

function Answer({ answer }: { answer: GenerateResponseDto }) {
  const { inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens } = answer.usage;
  const notice = STOP_NOTICES[answer.stopReason];

  return (
    <VStack gap={3}>
      {notice && <Banner status="warning" title={notice} />}
      <Card>
        <VStack gap={3}>
          <Text as="p" style={{ whiteSpace: "pre-wrap" }}>
            {answer.text}
          </Text>
          <Text type="supporting" color="secondary" hasTabularNumbers>
            Token vào: {inputTokens} · đọc cache: {cacheReadTokens} · ghi cache: {cacheWriteTokens} · ra: {outputTokens}
          </Text>
        </VStack>
      </Card>
    </VStack>
  );
}
