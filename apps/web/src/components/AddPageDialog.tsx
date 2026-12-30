import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { HStack } from "@astryxdesign/core/HStack";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { useState } from "react";

const MAX_NAME_LENGTH = 60;

export function AddPageDialog({ onAdd, onClose }: { onAdd: (name: string) => void; onClose: () => void }) {
  const [draft, setDraft] = useState("");
  const name = draft.trim().slice(0, MAX_NAME_LENGTH);
  return (
    <Dialog isOpen onOpenChange={onClose} purpose="form" width={420}>
      <VStack
        as="form"
        gap={4}
        onSubmit={(event) => {
          event.preventDefault();
          if (name) onAdd(name);
        }}
      >
        <DialogHeader title="Thêm trang" onOpenChange={onClose} />
        <TextInput label="Tên trang" value={draft} onChange={setDraft} placeholder="Ví dụ: Bảng giá" hasAutoFocus />
        <HStack gap={2} justify="end">
          <Button variant="secondary" label="Huỷ" onClick={onClose} />
          <Button type="submit" variant="primary" label="Thêm trang" isDisabled={!name} />
        </HStack>
      </VStack>
    </Dialog>
  );
}
