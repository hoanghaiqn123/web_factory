import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Link } from "@astryxdesign/core/Link";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ProjectResponseDto } from "@web-factory/api/dtos";
import { useState } from "react";
import { hasFailed, useBuildSite, useDrawWireframe, useStyles } from "../api/projects";
import type { Run } from "../api/projects";
import { toPreviewUrl } from "../lib/preview";
import { useModel } from "../lib/use-model";
import { TokenUsage } from "./TokenUsage";
import { WireframePanel } from "./WireframePanel";

const WIDTHS: Record<string, string> = { desktop: "100%", phone: "390px" };

type View = "wireframe" | "site";
type SitePanelProps = {
  projectId: string;
  draw: Run<"draw"> | undefined;
  build: Run<"build"> | undefined;
  project: ProjectResponseDto | undefined;
  loadError: Error | null;
};

/** The wireframe until the user approves it, then the site. */
export function SitePanel({ projectId, draw, build, project, loadError }: SitePanelProps) {
  const [device, setDevice] = useState("desktop");
  const [chosenView, setChosenView] = useState<View>();
  const { data: library } = useStyles();
  const { choice } = useModel();
  const { mutate: startBuild } = useBuildSite();

  const { wireframe, site } = project ?? {};
  const isBuilding = build?.status === "pending";
  const defaultView = site && !(wireframe && hasFailed(build)) ? "site" : "wireframe";
  const view = isBuilding ? "wireframe" : (chosenView ?? defaultView);
  const url = site && toPreviewUrl(site.previewPath);
  const style = library?.styles.find(({ id }) => id === wireframe?.style);
  const hasEmptyPage = wireframe?.pages.some(({ sections }) => sections.length === 0) ?? true;
  const run = build ?? draw;

  const approve = () => {
    if (!wireframe || !choice) return;
    setChosenView(undefined);
    startBuild({ projectId, ...choice, wireframe });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--color-background-muted)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, padding: 12, minHeight: 60 }}>
        {wireframe && site && !isBuilding && (
          <SegmentedControl label="Đang xem" value={view} onChange={(value) => setChosenView(value as View)}>
            <SegmentedControlItem value="wireframe" label="Wireframe" />
            <SegmentedControlItem value="site" label="Trang web" />
          </SegmentedControl>
        )}
        {view === "wireframe" && wireframe && !site && !isBuilding && <Text weight="semibold">Xem và sửa bố cục trước khi ghép trang</Text>}
        {view === "site" && site && (
          <SegmentedControl label="Cỡ màn hình" value={device} onChange={setDevice}>
            <SegmentedControlItem value="desktop" label="Máy tính" />
            <SegmentedControlItem value="phone" label="Điện thoại" />
          </SegmentedControl>
        )}
        <span style={{ flex: 1 }} />
        {view === "site" && url && (
          <Link href={url} target="_blank">
            Mở tab mới
          </Link>
        )}
        {view === "wireframe" && wireframe && (
          <Button
            variant="primary"
            label={site ? "Ghép lại trang" : "Đồng ý, ghép trang"}
            isLoading={isBuilding}
            isDisabled={!choice || hasEmptyPage}
            onClick={approve}
          />
        )}
      </div>
      <Notices draw={draw} build={build} project={project} loadError={loadError} isSiteShown={view === "site"} />
      <div style={{ flex: 1, minHeight: 0, display: "flex", justifyContent: "center", padding: "0 12px 12px" }}>
        {url && (
          // The key holds what the site only reads while it loads: its style and its blocks.
          <iframe
            key={`${project?.style}:${build?.status === "success" ? build.startedAt : ""}`}
            src={url}
            title="Trang web"
            hidden={view !== "site"}
            style={{ width: WIDTHS[device], maxWidth: "100%", height: "100%", border: "1px solid var(--color-border)", background: "#fff" }}
          />
        )}
        {view === "wireframe" && wireframe && style && (
          <div style={{ flex: 1, minWidth: 0 }}>
            <WireframePanel projectId={projectId} wireframe={wireframe} style={style} isLocked={isBuilding} />
          </div>
        )}
        {draw?.status === "pending" && <WireframeSkeleton />}
      </div>
      {run?.result && (
        <div style={{ padding: "0 12px 8px" }}>
          <TokenUsage usage={run.result.usage} />
        </div>
      )}
    </div>
  );
}

type NoticesProps = Omit<SitePanelProps, "projectId"> & { isSiteShown: boolean };

function Notices({ draw, build, project, loadError, isSiteShown }: NoticesProps) {
  const { mutate: drawAgain } = useDrawWireframe();
  const failedBuild = hasFailed(build) ? build : undefined;
  const failedDraw = hasFailed(draw) ? draw : undefined;
  // Each note is about one step, so it goes away when the next step begins.
  const note = build ? build.result?.isSaved && build.result.message : draw?.result?.isSaved && draw.result.message;
  const publicColumns = (isSiteShown && project?.site?.publicColumns) || [];
  return (
    <VStack gap={2} style={{ padding: "0 12px 12px", maxHeight: "40%", overflowY: "auto" }}>
      {failedDraw && (
        <Banner
          status="error"
          title="AI chưa vẽ được wireframe"
          description={toReason(failedDraw)}
          endContent={<Button size="sm" label="Thử lại" onClick={() => drawAgain(failedDraw.input)} />}
        />
      )}
      {failedBuild && <Banner status="error" title="AI chưa ghép được trang" description={toReason(failedBuild)} />}
      {build?.status === "pending" && (
        <Banner status="info" title="Đang ghép các khối theo wireframe" description="Thường mất vài giây. Bố cục tạm khoá trong lúc này." />
      )}
      {loadError && <Banner status="error" title="Không mở được dự án" description={loadError.message} />}
      {note && <Banner status="info" title="Ghi chú của AI" description={note} />}
      {publicColumns.length > 0 && (
        <Banner
          status="warning"
          title="Trang có danh sách công khai"
          description={`Ai mở trang cũng xem được dữ liệu ở các cột: ${publicColumns.join(", ")}.`}
        />
      )}
    </VStack>
  );
}

function toReason({ error, result }: Run): string {
  return error?.message || result?.message || "Hãy thử lại, hoặc đổi model trong Cài đặt.";
}

function WireframeSkeleton() {
  return (
    <VStack gap={4} padding={6} width="100%" aria-busy style={{ overflow: "hidden", background: "var(--color-background-surface)" }}>
      <Text color="secondary">Đang vẽ wireframe, thường mất vài giây…</Text>
      <Skeleton height={40} />
      <Skeleton height={160} />
      <Skeleton height={120} />
      <Skeleton height={120} />
    </VStack>
  );
}
