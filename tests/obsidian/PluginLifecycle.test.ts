import { describe, it, expect, vi } from "vitest";
import { FloatingStickyNoteManager } from "../../src/obsidian/FloatingStickyNoteManager";
import { StructuredLogger } from "../../src/diagnostics/Logger";
import { DiagnosticCode } from "../../src/diagnostics/DiagnosticTypes";
import { WorkspaceLeaf } from "obsidian";
import { IdGenerator } from "../../src/model/Ids";

describe("Obsidian Plugin Lifecycle & Policy Compliance", () => {
  it("disposeForUnload() does NOT call leaf.detach() on active popout leaves", () => {
    const manager = FloatingStickyNoteManager.getInstance();
    const leaf = new WorkspaceLeaf();
    const detachSpy = vi.spyOn(leaf, "detach");

    const noteId = IdGenerator.stickyNoteId("test_unload");
    // Simulate a registered popout leaf
    (manager as unknown as { activePopoutLeaves: Map<string, WorkspaceLeaf> }).activePopoutLeaves.set(
      noteId,
      leaf
    );

    manager.disposeForUnload();

    expect(detachSpy).not.toHaveBeenCalled();
    expect(manager.getActivePopoutLeaves().size).toBe(0);
  });

  it("StructuredLogger.info() does not log to console.info in production (debugMode = false)", () => {
    const logger = StructuredLogger.getInstance();
    logger.debugMode = false;
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    logger.info(DiagnosticCode.GENERAL_INFO, "Routine startup info");

    expect(infoSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();

    infoSpy.mockRestore();
    warnSpy.mockRestore();
  });
});
