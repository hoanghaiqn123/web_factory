import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import type { Style } from "@web-factory/schema";
import { StyleProvider } from "@web-factory/styles";
import { useState } from "react";
import type { ReactNode } from "react";

const COLOR_NAMES: Record<keyof Style["colors"], string> = { background: "Nền", surface: "Bề mặt", text: "Chữ", accent: "Nhấn" };

/** Samples of the components that blocks are made of, in one style. */
export function MaterialBoard({ style }: { style: Style }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  return (
    <StyleProvider style={style} minHeight="100%">
      <VStack gap={6} padding={5}>
        <Heading level={1}>{style.name}</Heading>

        <Sample title="Màu">
          <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
            {(Object.keys(COLOR_NAMES) as (keyof Style["colors"])[]).map((key) => (
              <VStack key={key} gap={1}>
                <span
                  style={{
                    height: 48,
                    background: style.colors[key],
                    border: "1px solid var(--color-border-emphasized)",
                    borderRadius: "var(--radius-element)",
                  }}
                />
                <Text type="supporting">{COLOR_NAMES[key]}</Text>
              </VStack>
            ))}
          </div>
        </Sample>

        <Sample title="Chữ">
          <Heading level={2}>Tiêu đề phần</Heading>
          <Heading level={3}>Tiêu đề nhỏ</Heading>
          <Text as="p">Nội dung chính, đủ dấu tiếng Việt: ắ, ễ, ộ, ữ, đ.</Text>
          <Text as="p" color="secondary">
            Chữ phụ dùng cho chú thích và ngày tháng.
          </Text>
        </Sample>

        <Sample title="Nút và nhãn">
          <HStack gap={2} wrap="wrap" align="center">
            <Button variant="primary" label="Nút chính" />
            <Button variant="secondary" label="Nút phụ" />
            <Badge label="Nhãn" />
          </HStack>
        </Sample>

        <Sample title="Thẻ">
          <Card padding={4} elevation="med">
            <VStack gap={2}>
              <Heading level={3}>Thẻ nội dung</Heading>
              <Text as="p">Dùng cho dịch vụ, bảng giá và bài viết.</Text>
            </VStack>
          </Card>
        </Sample>

        <Sample title="Biểu mẫu">
          <TextInput label="Họ tên" value={name} onChange={setName} placeholder="Nguyễn Văn An" />
          <TextArea label="Lời nhắn" value={message} onChange={setMessage} rows={2} />
          <Banner status="success" title="Đã gửi thành công" />
        </Sample>
      </VStack>
    </StyleProvider>
  );
}

function Sample({ title, children }: { title: string; children: ReactNode }) {
  return (
    <VStack as="section" gap={3}>
      <Text type="supporting" color="secondary">
        {title}
      </Text>
      {children}
    </VStack>
  );
}
