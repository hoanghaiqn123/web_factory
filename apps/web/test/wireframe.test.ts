import type { Wireframe } from "@web-factory/schema";
import { describe, expect, it } from "vitest";
import { addPage, addSection, countPages, listReusable, listSections, moveSection, removePage, removeSection, reuseSection } from "../src/lib/wireframe";

const section = (id: string, name = id) => ({ id, use: `fe.${name}@1`, summary: "" });
const WIREFRAME: Wireframe = {
  language: "vi",
  style: "japandi",
  sections: [section("menu", "nav-bar"), section("hero"), section("faq"), section("footer"), section("prices", "pricing")],
  pages: [
    { path: "/", name: "Trang chủ", sections: ["menu", "hero", "faq", "footer"] },
    { path: "/gia", name: "Giá", sections: ["menu", "prices", "footer"] },
  ],
};
const ids = (wireframe: Wireframe, path = "/") => listSections(wireframe, path).map(({ id }) => id);

describe("wireframe changes", () => {
  it("moves a section up and down on one page only", () => {
    expect(ids(moveSection(WIREFRAME, "/", "faq", 1))).toEqual(["menu", "faq", "hero", "footer"]);
    const moved = moveSection(WIREFRAME, "/", "menu", 3);
    expect(ids(moved)).toEqual(["hero", "faq", "footer", "menu"]);
    expect(ids(moved, "/gia")).toEqual(["menu", "prices", "footer"]);
  });

  it("removes a section from one page and forgets it after the last one", () => {
    expect(countPages(WIREFRAME, "menu")).toBe(2);
    const once = removeSection(WIREFRAME, "/", "menu");
    expect(countPages(once, "menu")).toBe(1);
    expect(once.sections).toHaveLength(5);
    expect(removeSection(once, "/gia", "menu").sections.map(({ id }) => id)).toEqual(["hero", "faq", "footer", "prices"]);
  });

  it("adds new and shared sections above the footer", () => {
    expect(ids(addSection(WIREFRAME, "/", "fe.faq@1"))).toEqual(["menu", "hero", "faq", "faq-2", "footer"]);
    expect(listReusable(WIREFRAME, "/").map(({ id }) => id)).toEqual(["prices"]);
    expect(ids(reuseSection(WIREFRAME, "/", "prices"))).toEqual(["menu", "hero", "faq", "prices", "footer"]);
    expect(ids(addSection(removeSection(WIREFRAME, "/", "footer"), "/", "fe.hero@1"))).toEqual(["menu", "hero", "faq", "hero-2"]);
  });

  it("adds a page with a readable address and removes it with its own sections", () => {
    const { wireframe, path } = addPage(WIREFRAME, "Đặt lịch hẹn!");
    expect(path).toBe("/dat-lich-hen");
    expect(ids(wireframe, path)).toEqual(["menu", "footer"]);
    expect(addPage(wireframe, "Đặt lịch hẹn").path).toBe("/dat-lich-hen-2");
    expect(addPage(WIREFRAME, "日本").path).toBe("/page");
    expect(removePage(WIREFRAME, "/gia").sections.map(({ id }) => id)).toEqual(["menu", "hero", "faq", "footer"]);
  });
});
