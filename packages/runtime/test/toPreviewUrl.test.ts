// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { toPreviewUrl } from "../src/frontend/toPreviewUrl";

function click(html: string): string | undefined {
  document.body.innerHTML = html;
  let url: string | undefined;
  document.body.addEventListener("click", (event) => (url = toPreviewUrl(event, "/preview/shop")), { once: true });
  document.querySelector("i")?.click();
  return url;
}

it("only changes links to other pages of the site", () => {
  expect(click('<a href="/menu"><i>Menu</i></a>')).toBe("/preview/shop/menu");
  expect(click('<a href="#pricing"><i>Pricing</i></a>')).toBeUndefined();
  expect(click('<a href="https://example.com"><i>Other</i></a>')).toBeUndefined();
  expect(click("<i>Text</i>")).toBeUndefined();
});
