import { Banner } from "@astryxdesign/core/Banner";
import { Link } from "@astryxdesign/core/Link";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ProjectResponseDto } from "@web-factory/api/dtos";
import { useState } from "react";
import type { useBuild } from "../api/projects";
import { toPreviewUrl } from "../lib/preview";
import { TokenUsage } from "./TokenUsage";

const WIDTHS: Record<string, string> = { desktop: "100%", phone: "390px" };

type SitePanelProps = { build: ReturnType<typeof useBuild>; project: ProjectResponseDto | undefined; loadError: Error | null };

export function SitePanel({ build, project, loadError }: SitePanelProps) {
  const [device, setDevice] = useState("desktop");
  const url = project && toPreviewUrl(project.previewPath);
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--color-background-muted)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 12 }}>
        <SegmentedControl label="Cỡ màn hình" value={device} onChange={setDevice}>
          <SegmentedControlItem value="desktop" label="Máy tính" />
          <SegmentedControlItem value="phone" label="Điện thoại" />
        </SegmentedControl>
        <span style={{ flex: 1 }} />
        {url && (
          <Link href={url} target="_blank">
            Mở tab mới
          </Link>
        )}
      </div>
      <Notices build={build} project={project} loadError={loadError} />
      <div style={{ flex: 1, minHeight: 0, display: "flex", justifyContent: "center", padding: "0 12px 12px" }}>
        {/* The style is part of the key, because a site reads it when it loads. */}
        {url && (
          <iframe
            key={project.style}
            src={url}
            title="Trang web"
            style={{ width: WIDTHS[device], maxWidth: "100%", height: "100%", border: "1px solid var(--color-border)", background: "#fff" }}
          />
        )}
        {build?.status === "pending" && <SiteSkeleton />}
      </div>
      {build?.result && (
        <div style={{ padding: "0 12px 8px" }}>
          <TokenUsage usage={build.result.usage} />
        </div>
      )}
    </div>
  );
}

function Notices({ build, project, loadError }: SitePanelProps) {
  const isRejected = build?.result?.isSaved === false;
  const note = build?.result?.isSaved ? build.result.message : undefined;
  return (
    <VStack gap={2} style={{ padding: "0 12px 12px", maxHeight: "40%", overflowY: "auto" }}>
      {build?.error && <Banner status="error" title="Không tạo được trang" description={build.error.message} />}
      {isRejected && (
        <Banner status="error" title="AI chưa ghép được trang" description={build.result?.message || "Hãy thử mô tả lại hoặc đổi model."} />
      )}
      {loadError && <Banner status="error" title="Không mở được dự án" description={loadError.message} />}
      {note && <Banner status="info" title="Ghi chú của AI" description={note} />}
      {project && project.publicColumns.length > 0 && (
        <Banner
          status="warning"
          title="Trang có danh sách công khai"
          description={`Ai mở trang cũng xem được dữ liệu ở các cột: ${project.publicColumns.join(", ")}.`}
        />
      )}
    </VStack>
  );
}

function SiteSkeleton() {
  return (
    <VStack gap={4} padding={6} width="100%" aria-busy style={{ overflow: "hidden", background: "var(--color-background-surface)" }}>
      <Text color="secondary">Đang ghép trang, thường mất vài giây…</Text>
      <Skeleton height={40} />
      <Skeleton height={200} />
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(3, 1fr)" }}>
        <Skeleton height={140} />
        <Skeleton height={140} />
        <Skeleton height={140} />
      </div>
      <Skeleton height={180} width="60%" />
    </VStack>
  );
}
