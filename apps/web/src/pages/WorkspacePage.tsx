import { useMediaQuery } from "@astryxdesign/core/hooks";
import { ResizeHandle, useResizable } from "@astryxdesign/core/Resizable";
import { percent } from "@astryxdesign/core/Resizable/utils";
import { pixel } from "@astryxdesign/core/Table";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { useParams } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useProject, useRun } from "../api/projects";
import { MaterialPanel } from "../components/MaterialPanel";
import { SitePanel } from "../components/SitePanel";

const MIN_PANEL_WIDTH = 280;

export function WorkspacePage() {
  const { projectId } = useParams({ from: "/projects/$projectId" });
  const isNarrow = useMediaQuery("(max-width: 900px)");
  const draw = useRun("draw", projectId);
  const build = useRun("build", projectId);
  const project = useProject(projectId, !draw || draw.result?.isSaved === true);

  const material = <MaterialPanel projectId={projectId} isDrawing={draw?.status === "pending"} isLocked={build?.status === "pending"} project={project.data} />;
  const site = <SitePanel projectId={projectId} draw={draw} build={build} project={project.data} loadError={project.error} />;
  return isNarrow ? <Tabs material={material} site={site} /> : <SplitView material={material} site={site} />;
}

type PanelsProps = { material: React.ReactNode; site: React.ReactNode };

function SplitView({ material, site }: PanelsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const materialSize = useResizable({
    defaultSize: percent(30, { min: pixel(MIN_PANEL_WIDTH) }),
    minSize: MIN_PANEL_WIDTH,
    maxSize: percent(60, { min: pixel(MIN_PANEL_WIDTH) }),
    containerRef,
    autoSaveId: "web-factory:material",
  });
  return (
    <div ref={containerRef} style={{ display: "flex", height: "100%" }}>
      <section aria-label="Material" style={{ width: materialSize.size, flexShrink: 0, minWidth: 0 }}>
        {material}
      </section>
      <ResizeHandle resizable={materialSize} hasDivider label="Đổi độ rộng của thẻ material" />
      <section aria-label="Trang web" style={{ flex: 1, minWidth: 0 }}>
        {site}
      </section>
    </div>
  );
}

function Tabs({ material, site }: PanelsProps) {
  const [tab, setTab] = useState("site");
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ padding: 8 }}>
        <SegmentedControl label="Thẻ đang xem" value={tab} onChange={setTab} layout="fill">
          <SegmentedControlItem value="material" label="Material" />
          <SegmentedControlItem value="site" label="Trang web" />
        </SegmentedControl>
      </div>
      {/* Both stay on the page, so a site keeps its state while the other tab is open. */}
      <div hidden={tab !== "material"} style={{ flex: 1, minHeight: 0 }}>
        {material}
      </div>
      <div hidden={tab !== "site"} style={{ flex: 1, minHeight: 0 }}>
        {site}
      </div>
    </div>
  );
}
