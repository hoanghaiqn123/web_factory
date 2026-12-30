/** Sites run on the API server, apart from this app. */
const PREVIEW_ORIGIN = import.meta.env.VITE_PREVIEW_ORIGIN ?? "http://localhost:8787";

export function toPreviewUrl(path: string): string {
  return `${PREVIEW_ORIGIN}${path}`;
}
