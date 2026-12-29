import { toHandlerName } from "@web-factory/schema/names";
import { Suspense, lazy, useMemo } from "react";
import type { ComponentType } from "react";
import type { PreviewData } from "../PreviewData";
import { BlockBoundary } from "./BlockBoundary";
import { useFlow } from "./useFlow";

type BlockComponent = ComponentType<Record<string, unknown>>;
type PreviewPageProps = { data: PreviewData; flowUrl: string; loadBlock: (use: string) => Promise<{ default: BlockComponent }> };

export function PreviewPage({ data, flowUrl, loadBlock }: PreviewPageProps) {
  const { received, send } = useFlow({ ...data, flowUrl });
  const blocks = useMemo(
    () => data.blocks.map((block) => ({ ...block, Block: lazy(() => loadBlock(block.use)) })),
    [data, loadBlock],
  );

  return blocks.map(({ id, props, outPorts, Block }) => {
    const handlers = outPorts.map((port) => [toHandlerName(port), (value: unknown) => send(`${id}.${port}`, value)]);
    return (
      // The id lets links such as "#pricing" scroll to a block.
      <div key={id} id={id}>
        <BlockBoundary id={id}>
          <Suspense>
            <Block {...props} {...selectInputs(received, id)} {...Object.fromEntries(handlers)} />
          </Suspense>
        </BlockBoundary>
      </div>
    );
  });
}

function selectInputs(received: Readonly<Record<string, unknown>>, id: string): Record<string, unknown> {
  const prefix = `${id}.`;
  const entries = Object.entries(received).filter(([port]) => port.startsWith(prefix));
  return Object.fromEntries(entries.map(([port, data]) => [port.slice(prefix.length), data]));
}
