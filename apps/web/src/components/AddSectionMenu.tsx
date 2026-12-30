import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import type { DropdownMenuOption } from "@astryxdesign/core/DropdownMenu";
import type { Wireframe } from "@web-factory/schema";
import { useBlocks } from "../api/blocks";
import { toBlockLabel } from "../lib/block-names";
import { addSection, listReusable, reuseSection } from "../lib/wireframe";

type AddSectionMenuProps = { wireframe: Wireframe; path: string; onChange: (wireframe: Wireframe) => void };

export function AddSectionMenu({ wireframe, path, onChange }: AddSectionMenuProps) {
  const { data, isPending } = useBlocks();
  const blocks = data?.blocks ?? [];
  const reusable = listReusable(wireframe, path);
  const items: DropdownMenuOption[] = [
    {
      type: "section",
      title: "Phần mới",
      items: blocks.map(({ id }) => ({ id, label: toBlockLabel(id), onClick: () => onChange(addSection(wireframe, path, id)) })),
    },
  ];
  if (reusable.length > 0) {
    items.push({
      type: "section",
      title: "Dùng chung với trang khác",
      items: reusable.map(({ id, use, summary }) => ({
        id,
        label: toBlockLabel(use),
        description: summary,
        onClick: () => onChange(reuseSection(wireframe, path, id)),
      })),
    });
  }
  return (
    <DropdownMenu
      button={{ label: "Thêm phần", variant: "secondary", isLoading: isPending, isDisabled: blocks.length === 0 }}
      menuWidth={300}
      menuMaxHeight={420}
      items={items}
    />
  );
}
