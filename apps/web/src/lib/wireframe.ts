import { dropUnusedSections } from "@web-factory/schema";
import type { Wireframe } from "@web-factory/schema";

export type WireframeSection = Wireframe["sections"][number];
type Page = Wireframe["pages"][number];

export function listSections({ sections, pages }: Wireframe, path: string): WireframeSection[] {
  const ids = pages.find((page) => page.path === path)?.sections ?? [];
  return ids.flatMap((id) => sections.find((section) => section.id === id) ?? []);
}

/** The sections of other pages that this page does not have yet. */
export function listReusable(wireframe: Wireframe, path: string): WireframeSection[] {
  const here = new Set(listSections(wireframe, path).map(({ id }) => id));
  return wireframe.sections.filter(({ id }) => !here.has(id));
}

export function countPages({ pages }: Wireframe, sectionId: string): number {
  return pages.filter(({ sections }) => sections.includes(sectionId)).length;
}

/** `to` is the position after the move. */
export function moveSection(wireframe: Wireframe, path: string, id: string, to: number): Wireframe {
  return changePage(wireframe, path, (ids) => ids.filter((other) => other !== id).toSpliced(to, 0, id));
}

/** Takes a section off one page. It stays on the other pages that share it. */
export function removeSection(wireframe: Wireframe, path: string, id: string): Wireframe {
  return dropUnusedSections(changePage(wireframe, path, (ids) => ids.filter((other) => other !== id)));
}

export function addSection(wireframe: Wireframe, path: string, use: string): Wireframe {
  const taken = wireframe.sections.map(({ id }) => id);
  const id = toFreeName(getBlockName(use), taken);
  return reuseSection({ ...wireframe, sections: [...wireframe.sections, { id, use, summary: "" }] }, path, id);
}

/** Puts a section at the end of a page, but above its footer. */
export function reuseSection(wireframe: Wireframe, path: string, id: string): Wireframe {
  const isFooter = (other: string | undefined) => wireframe.sections.some(({ id: footer, use }) => footer === other && getBlockName(use) === "footer");
  return changePage(wireframe, path, (ids) => ids.toSpliced(isFooter(ids.at(-1)) ? -1 : ids.length, 0, id));
}

export function setSummary(wireframe: Wireframe, id: string, summary: string): Wireframe {
  return { ...wireframe, sections: wireframe.sections.map((section) => (section.id === id ? { ...section, summary } : section)) };
}

/** A new page starts with the menu and footer of the first page. */
export function addPage(wireframe: Wireframe, name: string): { wireframe: Wireframe; path: string } {
  const taken = wireframe.pages.map((page) => page.path.slice(1));
  const path = `/${toFreeName(toSlug(name) || "page", taken)}`;
  const shared = listSections(wireframe, wireframe.pages[0]?.path ?? "/").filter(({ use }) => ["nav-bar", "footer"].includes(getBlockName(use)));
  const page = { path, name, sections: shared.map(({ id }) => id) };
  return { wireframe: { ...wireframe, pages: [...wireframe.pages, page] }, path };
}

export function removePage(wireframe: Wireframe, path: string): Wireframe {
  return dropUnusedSections({ ...wireframe, pages: wireframe.pages.filter((page) => page.path !== path) });
}

/** "fe.nav-bar@1" is "nav-bar". */
export function getBlockName(use: string): string {
  return use.replace(/^\w+\./, "").replace(/@\d+$/, "");
}

function changePage(wireframe: Wireframe, path: string, change: (ids: Page["sections"]) => string[]): Wireframe {
  return { ...wireframe, pages: wireframe.pages.map((page) => (page.path === path ? { ...page, sections: change(page.sections) } : page)) };
}

function toFreeName(name: string, taken: readonly string[]): string {
  let free = name;
  for (let count = 2; taken.includes(free); count++) free = `${name}-${count}`;
  return free;
}

/** "Bảng giá" becomes "bang-gia". */
function toSlug(name: string): string {
  const plain = name.toLowerCase().replaceAll("đ", "d").normalize("NFD").replace(/\p{M}/gu, "");
  return plain.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
