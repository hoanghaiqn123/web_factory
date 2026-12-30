import { Banner } from "@astryxdesign/core/Banner";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ProjectResponseDto } from "@web-factory/api/dtos";
import { useState } from "react";
import { useSetStyle, useStyles } from "../api/projects";
import type { useBuild } from "../api/projects";
import { useRecentProjects } from "../stores/recent-projects";
import { MaterialBoard } from "./MaterialBoard";
import { StylePicker } from "./StylePicker";

type MaterialPanelProps = { projectId: string; build: ReturnType<typeof useBuild>; project: ProjectResponseDto | undefined };

export function MaterialPanel({ projectId, build, project }: MaterialPanelProps) {
  const [view, setView] = useState("material");
  const { data, error } = useStyles();
  const { mutate, isPending, error: saveError, variables } = useSetStyle(projectId);
  const { projects } = useRecentProjects();
  // A build is forgotten when the page reloads.
  const prompt = build?.input.prompt ?? projects.find(({ id }) => id === projectId)?.prompt;
  const styles = data?.styles ?? [];
  // Shows a new style at once, while it is being saved.
  const styleId = isPending ? variables.style : project?.style;
  const style = styles.find(({ id }) => id === styleId);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ padding: 12 }}>
        <SegmentedControl label="Nội dung của thẻ" value={view} onChange={setView} layout="fill">
          <SegmentedControlItem value="material" label="Material" />
          <SegmentedControlItem value="styles" label="Đổi phong cách" />
        </SegmentedControl>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        {error && <Banner status="error" title="Không tải được phong cách" description={error.message} />}
        {saveError && <Banner status="error" title="Không đổi được phong cách" description={saveError.message} />}
        {view === "styles" && (
          <StylePicker styles={styles} selectedId={styleId} isDisabled={!project || isPending} onSelect={(id) => mutate({ style: id })} />
        )}
        {view === "material" && style && <MaterialBoard style={style} />}
        {view === "material" && !style && project && (
          <EmptyState title="Trang chưa có phong cách" description="Mở Đổi phong cách để chọn một phong cách." />
        )}
        {view === "material" && !project && build?.status === "pending" && <MaterialSkeleton />}
      </div>
      {prompt && (
        <div style={{ padding: 12, borderTop: "1px solid var(--color-border)", maxHeight: "30%", overflowY: "auto" }}>
          <VStack gap={1}>
            <Text as="p" type="supporting" color="secondary">
              Yêu cầu của bạn
            </Text>
            <Text as="p">{prompt}</Text>
          </VStack>
        </div>
      )}
    </div>
  );
}

function MaterialSkeleton() {
  return (
    <VStack gap={4} padding={5} aria-busy>
      <Text color="secondary">Đang chọn phong cách phù hợp…</Text>
      <Skeleton height={40} width="60%" />
      <Skeleton height={48} />
      <Skeleton height={180} />
      <Skeleton height={120} />
    </VStack>
  );
}
