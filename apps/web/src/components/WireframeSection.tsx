import { Badge } from "@astryxdesign/core/Badge";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import type { Style } from "@web-factory/schema";
import { useState } from "react";
import { toBlockLabel } from "../lib/block-names";
import type { WireframeSection as Section } from "../lib/wireframe";
import { BlockSketch } from "./BlockSketch";
import { TrashIcon } from "./icons";

const MAX_SUMMARY_LENGTH = 500;

type WireframeSectionProps = {
  section: Section;
  style: Style;
  /** On how many pages this section is. */
  pageCount: number;
  isLocked: boolean;
  onSummaryChange: (summary: string) => void;
  onRemove: () => void;
};

export function WireframeSection({ section, style, pageCount, isLocked, onSummaryChange, onRemove }: WireframeSectionProps) {
  const label = toBlockLabel(section.use);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
      <div style={{ flex: "3 1 260px", minWidth: 0, alignSelf: "center", border: "1px solid var(--color-border)" }}>
        <BlockSketch use={section.use} look={style} />
      </div>
      <div style={{ flex: "2 1 220px", minWidth: 0, display: "grid", gap: 6, alignContent: "start" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 32 }}>
          <Text weight="semibold">{label}</Text>
          {pageCount > 1 && <Badge label={`Có ở ${pageCount} trang`} />}
          <span style={{ flex: 1 }} />
          {!isLocked && <IconButton label={`Xoá ${label}`} icon={<TrashIcon width={18} height={18} />} variant="ghost" size="sm" onClick={onRemove} />}
        </div>
        <SummaryInput key={section.summary} label={`Nội dung của ${label}`} summary={section.summary} isLocked={isLocked} onSave={onSummaryChange} />
      </div>
    </div>
  );
}

type SummaryInputProps = { label: string; summary: string; isLocked: boolean; onSave: (summary: string) => void };

/** Saves when the user leaves the field, not on every key. */
function SummaryInput({ label, summary, isLocked, onSave }: SummaryInputProps) {
  const [draft, setDraft] = useState(summary);
  const text = draft.trim();
  return (
    <TextArea
      label={label}
      isLabelHidden
      value={draft}
      onChange={setDraft}
      onBlur={() => {
        if (text !== summary) onSave(text);
      }}
      placeholder="Phần này nói gì? Để trống thì AI tự viết."
      rows={2}
      htmlMaxLength={MAX_SUMMARY_LENGTH}
      isReadOnly={isLocked}
      width="100%"
    />
  );
}
