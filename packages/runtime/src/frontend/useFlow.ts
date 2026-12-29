import { useCallback, useState } from "react";
import type { Delivery } from "../Flow";
import type { PreviewData } from "../PreviewData";

type FlowOptions = Pick<PreviewData, "links" | "serverPorts"> & { flowUrl: string };

/** Holds the data that has reached each in port, and sends data out of the out ports. */
export function useFlow({ links, serverPorts, flowUrl }: FlowOptions) {
  const [received, setReceived] = useState<Readonly<Record<string, unknown>>>({});

  const send = useCallback(
    async (from: string, data: unknown): Promise<void> => {
      const receive = (deliveries: Delivery[]) => {
        setReceived((current) => ({ ...current, ...Object.fromEntries(deliveries.map((item) => [item.to, item.data])) }));
      };
      receive(links.filter((link) => link.from === from).map(({ to }) => ({ to, data })));
      if (serverPorts.includes(from)) receive(await callServer(flowUrl, { from, data }));
    },
    [links, serverPorts, flowUrl],
  );

  return { received, send };
}

async function callServer(url: string, body: { from: string; data: unknown }): Promise<Delivery[]> {
  // No JSON content type: the page has its own origin, and that header would cost an extra preflight request.
  const response = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`The server answered with ${response.status}.`);
  return ((await response.json()) as { deliveries: Delivery[] }).deliveries;
}
