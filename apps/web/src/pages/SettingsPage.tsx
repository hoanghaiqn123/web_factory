import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack } from "@astryxdesign/core/VStack";
import { useAiModels } from "../api/ai";
import { ModelSelector } from "../components/ModelSelector";
import { PromptTester } from "../components/PromptTester";
import { ScrollPage } from "../components/ScrollPage";
import { listChoices, resolveChoice } from "../lib/model-choice";
import { useModelChoice } from "../stores/model-choice";

export function SettingsPage() {
  return (
    <ScrollPage>
      <VStack gap={6}>
        <Heading level={1}>Cài đặt</Heading>
        <ModelSettings />
      </VStack>
    </ScrollPage>
  );
}

function ModelSettings() {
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
    <VStack gap={6}>
      {data.providers.map(
        ({ id, name, error: providerError }) =>
          providerError && (
            <Banner key={id} status="warning" title={`Không dùng được ${name}`} description={providerError} endContent={retryButton} />
          ),
      )}
      {choice && (
        <>
          <ModelSelector providers={data.providers} choice={choice} onChange={setChoice} />
          <VStack gap={3}>
            <Heading level={2}>Thử model</Heading>
            <PromptTester choice={choice} />
          </VStack>
        </>
      )}
    </VStack>
  );
}
