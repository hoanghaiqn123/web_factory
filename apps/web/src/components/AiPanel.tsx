import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack } from "@astryxdesign/core/VStack";
import { useAiModels } from "../api/ai";
import { listChoices, resolveChoice } from "../lib/model-choice";
import { useModelChoice } from "../stores/model-choice";
import { ModelSelector } from "./ModelSelector";
import { PromptTester } from "./PromptTester";

export function AiPanel() {
  const { data, error, isPending, isFetching, refetch } = useAiModels();
  const { choice: savedChoice, setChoice } = useModelChoice();
  const retryButton = <Button label="Tải lại" isLoading={isFetching} onClick={() => void refetch()} />;

  if (isPending) return <Skeleton height={64} />;
  if (error) {
    return <Banner status="error" title="Không tải được danh sách model" description={error.message} endContent={retryButton} />;
  }
  if (data.providers.length === 0) {
    return (
      <EmptyState
        title="Chưa có API key"
        description="Thêm ít nhất một key vào apps/api/.env, khởi động lại máy chủ API rồi tải lại."
        actions={retryButton}
      />
    );
  }

  const choice = resolveChoice(savedChoice, listChoices(data.providers));

  return (
    <VStack gap={4}>
      {data.providers.map(
        ({ id, name, error: providerError }) =>
          providerError && (
            <Banner key={id} status="warning" title={`Không dùng được ${name}`} description={providerError} endContent={retryButton} />
          ),
      )}
      {choice && (
        <>
          <ModelSelector providers={data.providers} choice={choice} onChange={setChoice} />
          <PromptTester choice={choice} />
        </>
      )}
    </VStack>
  );
}
