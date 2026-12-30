import { Banner } from "@astryxdesign/core/Banner";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack } from "@astryxdesign/core/VStack";
import { useStyles } from "../api/ai";
import { StyleBoard } from "./StyleBoard";

export function StyleGallery() {
  const { data, error, isPending } = useStyles();
  return (
    <VStack as="section" gap={3}>
      <Heading level={2}>Phong cách có sẵn</Heading>
      {isPending && <Skeleton height={320} />}
      {error && <Banner status="error" title="Không tải được phong cách" description={error.message} />}
      {data?.styles.length === 0 && <EmptyState title="Chưa có phong cách" description="Chạy pnpm seed:styles --local rồi tải lại trang." />}
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill, minmax(min(320px, 100%), 1fr))" }}>
        {data?.styles.map((style) => (
          <StyleBoard key={style.id} style={style} />
        ))}
      </div>
    </VStack>
  );
}
