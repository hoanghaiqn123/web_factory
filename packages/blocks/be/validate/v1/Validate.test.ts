import { expect, it } from "vitest";
import Validate from "./Validate";

const block = new Validate({ required: ["guest"], emails: ["email"] });

it.each([{ guest: "An", email: "an@example.com" }, { guest: "An", email: "" }, { guest: 0 }])("lets %o through unchanged", async (data) => {
  expect(await block.input(data)).toEqual({ valid: data });
});

it.each([{}, { guest: "  " }, { guest: null }, { guest: "An", email: "an@" }, { guest: "An", email: 5 }])("stops %o", async (data) => {
  expect(await block.input(data)).toEqual({ invalid: { ok: false } });
});
