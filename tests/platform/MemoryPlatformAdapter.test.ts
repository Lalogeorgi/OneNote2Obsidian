import { describe, it, expect, beforeEach } from "vitest";
import { PlatformManager } from "../../src/platform/PlatformManager";
import { MemoryPlatformAdapter } from "../../src/platform/MemoryPlatformAdapter";

describe("PlatformManager & MemoryPlatformAdapter (Zero Direct FS Access)", () => {
  beforeEach(() => {
    PlatformManager.setAdapter(null);
  });

  it("returns MemoryPlatformAdapter by default without requiring Node fs", () => {
    const adapter = PlatformManager.getAdapter();
    expect(adapter).toBeInstanceOf(MemoryPlatformAdapter);
    expect(adapter.platformName).toBe("in-memory");
  });

  it("supports full staging, reading, listing, and cleanup lifecycle in memory", async () => {
    const adapter = new MemoryPlatformAdapter();
    const dir = await adapter.createStagingDirectory("onenote-test-");
    expect(await adapter.exists(dir)).toBe(true);

    const filePath = adapter.joinPath(dir, "Section1.one");
    const payload = new Uint8Array([0x01, 0x02, 0x03, 0x04]);
    await adapter.writeStagedFile(filePath, payload);

    const listed = await adapter.listStagedFiles(dir);
    expect(listed).toEqual(["Section1.one"]);

    const readBack = new Uint8Array(await adapter.readStagedFile(filePath));
    expect(Array.from(readBack)).toEqual([1, 2, 3, 4]);

    await adapter.removeDirectory(dir);
    expect(await adapter.exists(filePath)).toBe(false);
  });
});
