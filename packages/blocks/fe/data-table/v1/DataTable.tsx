import { Banner } from "@astryxdesign/core/Banner";
import { Heading } from "@astryxdesign/core/Heading";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Table } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useEffect, useState } from "react";

type DataTableProps = {
  title?: string;
  columns: { name: string; label: string }[];
  empty: string;
  failure: string;
  data?: { rows: Record<string, unknown>[] };
  onLoad?: (data: Record<string, never>) => Promise<void>;
};

export default function DataTable({ title, columns, empty, failure, data, onLoad }: DataTableProps) {
  const [hasFailed, setHasFailed] = useState(false);

  // Loads once. Later changes arrive on the data port.
  useEffect(() => {
    onLoad?.({}).catch(() => setHasFailed(true));
  }, []);

  return (
    <VStack as="section" gap={4} padding={6} maxWidth={960} style={{ marginInline: "auto" }}>
      {title && <Heading level={2}>{title}</Heading>}
      {!data && (hasFailed ? <Banner status="error" title={failure} /> : <Skeleton height={120} />)}
      {data?.rows.length === 0 && <Text color="secondary">{empty}</Text>}
      {data && data.rows.length > 0 && (
        <Table
          data={data.rows}
          columns={columns.map(({ name, label }) => ({ key: name, header: label, renderCell: (row) => toText(row[name]) }))}
        />
      )}
    </VStack>
  );
}

function toText(value: unknown): string {
  if (value === null || value === undefined) return "";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}
