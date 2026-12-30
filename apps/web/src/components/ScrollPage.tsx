import type { ReactNode } from "react";

/** A page of text and forms. It scrolls inside the frame of the app. */
export function ScrollPage({ children }: { children: ReactNode }) {
  return (
    <div style={{ height: "100%", overflowY: "auto" }}>
      <div style={{ maxWidth: 720, marginInline: "auto", padding: 24 }}>{children}</div>
    </div>
  );
}
