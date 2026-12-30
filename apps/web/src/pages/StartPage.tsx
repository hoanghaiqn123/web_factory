import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { TextArea } from "@astryxdesign/core/TextArea";
import { VStack } from "@astryxdesign/core/VStack";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import type { KeyboardEvent } from "react";
import { useDrawWireframe } from "../api/projects";
import { useModel } from "../lib/use-model";
import { useRecentProjects } from "../stores/recent-projects";

export function StartPage() {
  const [draft, setDraft] = useState("");
  const { choice, isPending } = useModel();
  const { mutate } = useDrawWireframe();
  const { add } = useRecentProjects();
  const navigate = useNavigate();
  const prompt = draft.trim();

  const start = () => {
    if (!choice || !prompt) return;
    // Every request makes a new site, so an earlier one is never replaced.
    const projectId = `site-${crypto.randomUUID().slice(0, 8)}`;
    mutate({ projectId, ...choice, prompt });
    add({ id: projectId, prompt });
    void navigate({ to: "/projects/$projectId", params: { projectId } });
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // Vietnamese keyboards use Enter to finish a word.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    start();
  };

  return (
    <div style={{ height: "100%", overflowY: "auto", display: "grid", placeItems: "center", padding: 24 }}>
      <VStack
        as="form"
        gap={4}
        width="100%"
        maxWidth={680}
        onSubmit={(event) => {
          event.preventDefault();
          start();
        }}
      >
        <Heading level={1} style={{ textAlign: "center" }}>
          Bạn muốn làm gì?
        </Heading>
        <TextArea
          label="Mô tả trang web"
          isLabelHidden
          placeholder="Ví dụ: Trang giới thiệu lớp yoga buổi sáng ở Đà Nẵng, khách để lại email để nhận lịch học"
          value={draft}
          onChange={setDraft}
          onKeyDown={handleKeyDown}
          rows={4}
          width="100%"
          hasAutoFocus
        />
        {!isPending && !choice && (
          <Banner status="warning" title="Chưa dùng được model AI nào" description="Mở Cài đặt ở menu bên trái để xem lý do." />
        )}
        <Button type="submit" variant="primary" label="Vẽ wireframe" isDisabled={!prompt || !choice} style={{ alignSelf: "end" }} />
      </VStack>
    </div>
  );
}
