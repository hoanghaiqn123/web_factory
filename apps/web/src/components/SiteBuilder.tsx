import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Link } from "@astryxdesign/core/Link";
import { TextArea } from "@astryxdesign/core/TextArea";
import { VStack } from "@astryxdesign/core/VStack";
import type { BuildSiteResponseDto } from "@web-factory/api/dtos";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { useBuildSite } from "../api/ai";
import type { ModelChoice } from "../lib/model-choice";
import { TokenUsage } from "./TokenUsage";

/** Sites run on the API server, apart from this app. */
const PREVIEW_ORIGIN = "http://localhost:8787";

export function SiteBuilder({ choice }: { choice: ModelChoice }) {
  const [prompt, setPrompt] = useState("");
  const { mutate, data, error, isPending } = useBuildSite();

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    mutate({ ...choice, prompt: prompt.trim() });
  };

  return (
    <VStack gap={4}>
      <VStack as="form" gap={3} hAlign="start" onSubmit={handleSubmit}>
        <TextArea label="Mô tả trang web" value={prompt} onChange={setPrompt} rows={4} width="100%" />
        <Button type="submit" variant="primary" label="Tạo trang" isLoading={isPending} isDisabled={!prompt.trim()} />
      </VStack>
      {error && <Banner status="error" title="Không tạo được trang" description={error.message} />}
      {data && <SiteResult site={data} />}
    </VStack>
  );
}

function SiteResult({ site }: { site: BuildSiteResponseDto }) {
  const url = PREVIEW_ORIGIN + site.previewPath;
  return (
    <VStack gap={3}>
      {!site.isSaved && (
        <Banner status="error" title="AI chưa ghép được trang" description={site.message || "Hãy thử mô tả lại hoặc đổi model."} />
      )}
      {site.isSaved && (
        <>
          {site.message && <Banner status="info" title="Ghi chú của AI" description={site.message} />}
          {site.publicColumns.length > 0 && (
            <Banner
              status="warning"
              title="Trang có danh sách công khai"
              description={`Ai mở trang cũng xem được dữ liệu ở các cột: ${site.publicColumns.join(", ")}.`}
            />
          )}
          <Link href={url} target="_blank">
            Mở trang trong tab mới
          </Link>
          <iframe src={url} title="Trang vừa tạo" style={{ width: "100%", height: 640, border: "1px solid #8884", borderRadius: 8 }} />
        </>
      )}
      <TokenUsage usage={site.usage} />
    </VStack>
  );
}
