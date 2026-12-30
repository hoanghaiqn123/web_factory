import { createReorderable } from "@astryxdesign/core";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { List, ListItem } from "@astryxdesign/core/List";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Text } from "@astryxdesign/core/Text";
import type { Style, Wireframe } from "@web-factory/schema";
import { useState } from "react";
import { useSaveWireframe } from "../api/projects";
import { addPage, countPages, listSections, moveSection, removePage, removeSection, setSummary } from "../lib/wireframe";
import { AddPageDialog } from "./AddPageDialog";
import { AddSectionMenu } from "./AddSectionMenu";
import { WireframeSection } from "./WireframeSection";

type WireframePanelProps = {
  projectId: string;
  wireframe: Wireframe;
  style: Style;
  /** True while blocks are being assembled. */
  isLocked: boolean;
};

/** The outline of the site. People change it here without any call to the AI. */
export function WireframePanel({ projectId, wireframe, style, isLocked }: WireframePanelProps) {
  const [selectedPath, setSelectedPath] = useState("/");
  const [isAddingPage, setIsAddingPage] = useState(false);
  const [past, setPast] = useState<Wireframe[]>([]);
  const { mutate } = useSaveWireframe(projectId);

  const page = wireframe.pages.find(({ path }) => path === selectedPath) ?? wireframe.pages[0];
  if (!page) return null;
  const { path } = page;
  const sections = listSections(wireframe, path);

  const change = (next: Wireframe) => {
    setPast([...past, wireframe]);
    mutate({ wireframe: next });
  };
  const undo = () => {
    const previous = past.at(-1);
    if (!previous) return;
    setPast(past.slice(0, -1));
    // Changing the style is not a change of the wireframe, so it stays.
    mutate({ wireframe: { ...previous, style: wireframe.style } });
  };
  const reorderable = createReorderable<string>({
    onReorder: ({ key, to }) => change(moveSection(wireframe, path, key, to)),
    isReorderable: () => !isLocked,
    handle: { placement: "start" },
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--color-background-surface)", border: "1px solid var(--color-border)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 12px", borderBottom: "1px solid var(--color-border)" }}>
        <TabList value={path} onChange={setSelectedPath} aria-label="Các trang" overflow="scroll" style={{ flex: 1, minWidth: 0 }}>
          {wireframe.pages.map((item) => (
            <Tab key={item.path} value={item.path} label={item.name} />
          ))}
        </TabList>
        {!isLocked && <Button variant="ghost" size="sm" label="Thêm trang" onClick={() => setIsAddingPage(true)} />}
        {!isLocked && path !== "/" && <Button variant="ghost" size="sm" label="Xoá trang" onClick={() => change(removePage(wireframe, path))} />}
      </div>
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: 12 }}>
        {sections.length === 0 && <EmptyState title="Trang chưa có phần nào" description="Bấm Thêm phần để bắt đầu." />}
        <List reorderable={reorderable} hasDividers aria-label={`Các phần của ${page.name}`}>
          {sections.map((section) => (
            <ListItem
              key={section.id}
              itemKey={section.id}
              align="first-line"
              label={
                <WireframeSection
                  section={section}
                  style={style}
                  pageCount={countPages(wireframe, section.id)}
                  isLocked={isLocked}
                  onSummaryChange={(summary) => change(setSummary(wireframe, section.id, summary))}
                  onRemove={() => change(removeSection(wireframe, path, section.id))}
                />
              }
            />
          ))}
        </List>
      </div>
      {!isLocked && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: 12, borderTop: "1px solid var(--color-border)" }}>
          <AddSectionMenu wireframe={wireframe} path={path} onChange={change} />
          <Button variant="ghost" label="Hoàn tác" isDisabled={past.length === 0} onClick={undo} />
          <Text type="supporting" color="secondary">
            Kéo tay nắm ở đầu mỗi phần để đổi thứ tự.
          </Text>
        </div>
      )}
      {isAddingPage && (
        <AddPageDialog
          onClose={() => setIsAddingPage(false)}
          onAdd={(name) => {
            const added = addPage(wireframe, name);
            change(added.wireframe);
            setSelectedPath(added.path);
            setIsAddingPage(false);
          }}
        />
      )}
    </div>
  );
}
