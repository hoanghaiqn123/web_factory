/** The preview address for a click on a link to another page of the site. Undefined for any other click. */
export function toPreviewUrl(event: Event, pagesUrl: string): string | undefined {
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  const href = link?.getAttribute("href");
  return href?.startsWith("/") ? pagesUrl + href : undefined;
}
