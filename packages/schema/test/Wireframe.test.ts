import { describe, expect, it } from "vitest";
import { parseWireframe, toBlueprintDraft } from "../src";
import type { Wireframe } from "../src";
import { DB_INSERT, EMAIL_FORM, HERO } from "./Fixtures";

const MANIFESTS = new Map([HERO, EMAIL_FORM, DB_INSERT].map((manifest) => [manifest.id, manifest]));
const WIREFRAME: Wireframe = {
  language: "vi",
  style: "japandi",
  sections: [
    { id: "hero", use: HERO.id, summary: "Giới thiệu quán" },
    { id: "join", use: EMAIL_FORM.id, summary: "" },
  ],
  pages: [
    { path: "/", name: "Trang chủ", sections: ["hero", "join"] },
    { path: "/news", name: "Tin tức", sections: ["join"] },
  ],
};

describe("parseWireframe", () => {
  it("accepts a section that two pages share", () => {
    expect(parseWireframe(WIREFRAME, MANIFESTS)).toEqual({ ok: true, value: WIREFRAME });
  });

  it("drops sections that are on no page", () => {
    const sections = [...WIREFRAME.sections, { id: "old", use: HERO.id, summary: "" }];
    expect(parseWireframe({ ...WIREFRAME, sections }, MANIFESTS)).toEqual({ ok: true, value: WIREFRAME });
  });

  it("reports every problem at once", () => {
    const [hero, join] = WIREFRAME.sections;
    const input = {
      ...WIREFRAME,
      sections: [hero, hero, { ...join, use: DB_INSERT.id }, { id: "map", use: "fe.map@1", summary: "" }],
      pages: [{ path: "/", name: "A", sections: ["hero", "hero", "none"] }, { path: "/", name: "B", sections: [] }],
    };
    expect(parseWireframe(input, MANIFESTS)).toEqual({
      ok: false,
      errors: [
        { path: "sections.hero", message: "Id is used more than once" },
        { path: "sections.join.use", message: '"be.db-insert@1" is a BE block. Sections use fe. blocks only' },
        { path: "sections.map.use", message: 'Block "fe.map@1" is not in the library' },
        { path: "pages./", message: "Path is used by more than one page" },
        { path: "pages./.sections", message: 'Section "hero" is on this page twice' },
        { path: "pages./.sections", message: 'Section "none" is not in sections' },
      ],
    });
  });
});

describe("toBlueprintDraft", () => {
  it("keeps the pages, their order and the blocks", () => {
    expect(toBlueprintDraft(WIREFRAME)).toEqual({
      language: "vi",
      style: "japandi",
      blocks: [{ id: "hero", use: HERO.id }, { id: "join", use: EMAIL_FORM.id }],
      pages: [{ path: "/", blocks: ["hero", "join"] }, { path: "/news", blocks: ["join"] }],
      connections: [],
    });
  });
});
