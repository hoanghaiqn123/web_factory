import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { List, ListItem } from "@astryxdesign/core/List";
import { VStack } from "@astryxdesign/core/VStack";
import { useNavigate } from "@tanstack/react-router";
import { ScrollPage } from "../components/ScrollPage";
import { useRecentProjects } from "../stores/recent-projects";

export function ProjectsPage() {
  const { projects } = useRecentProjects();
  const navigate = useNavigate();
  return (
    <ScrollPage>
      <VStack gap={4}>
        <Heading level={1}>Dự án</Heading>
        {projects.length === 0 && <EmptyState title="Chưa có dự án" description="Các trang bạn tạo trên trình duyệt này sẽ hiện ở đây." />}
        <List>
          {projects.map(({ id, prompt }) => (
            <ListItem
              key={id}
              label={prompt}
              description={id}
              onClick={() => void navigate({ to: "/projects/$projectId", params: { projectId: id } })}
            />
          ))}
        </List>
      </VStack>
    </ScrollPage>
  );
}
