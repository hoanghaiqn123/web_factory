import { Banner } from "@astryxdesign/core/Banner";
import { Component } from "react";
import type { ReactNode } from "react";

type BlockBoundaryProps = { id: string; children: ReactNode };

/** Keeps the rest of the page working when one block breaks. */
export class BlockBoundary extends Component<BlockBoundaryProps, { error?: Error }> {
  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  override state: { error?: Error } = {};

  override render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return <Banner status="error" title={`Khối "${this.props.id}" bị lỗi`} description={error.message} />;
  }
}
