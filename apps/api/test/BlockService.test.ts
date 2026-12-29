import { describe, expect, it } from "vitest";
import { BlockCompiler } from "../src/services/BlockCompiler";
import { BlockService } from "../src/services/BlockService";
import { FakeBlockRepository } from "./FakeBlockRepository";

const MANIFEST = { id: "fe.note@1", description: "A note.", props: { type: "object", properties: {} }, ports: { in: {}, out: {} }, permissions: [] };
const SOURCE = "export default function Note() { return <p>Hi</p>; }";

describe("BlockService", () => {
  const repository = new FakeBlockRepository();
  const service = new BlockService(repository, new BlockCompiler(new Set(["react"])));

  it("compiles and stores a block once", async () => {
    expect(await service.publish(MANIFEST, SOURCE)).toBe("fe.note@1");
    expect(repository.blocks.get("fe.note@1")?.js).toContain("_jsx");
    await expect(service.publish(MANIFEST, SOURCE)).rejects.toMatchObject({ code: "block_exists", status: 409 });
  });

  it("explains what is wrong with a manifest or its code", async () => {
    await expect(service.publish({ ...MANIFEST, id: "note" }, SOURCE)).rejects.toMatchObject({
      code: "invalid_block",
      details: [{ path: "id" }],
    });
    await expect(service.publish({ ...MANIFEST, id: "fe.note@2" }, "export default (")).rejects.toThrow("Unexpected token");
    expect(repository.blocks.size).toBe(1);
  });
});
