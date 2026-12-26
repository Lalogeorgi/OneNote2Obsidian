import { describe, it, expect } from "vitest";
import { ViewportManager } from "../../src/geometry/ViewportManager";
import { Rectangle } from "../../src/geometry/Rectangle";

describe("ViewportManager Top-Left Anchoring & Scroll Clamping", () => {
  it("anchors top-left bounds at (0, 0) with zero default padding", () => {
    const canvasBounds = new Rectangle(0, 0, 1200, 800);
    const transform = ViewportManager.calculateTopLeftToBounds(canvasBounds, 1400, 900, {
      align: "top-left",
    });

    expect(transform.x).toBe(0);
    expect(transform.y).toBe(0);
    expect(transform.scale).toBe(1.0);
  });

  it("clamps positive x and y to 0 so user cannot scroll upper or left of origin", () => {
    const clamped = ViewportManager.clampTopLeftAnchor({ x: 180, y: 240, scale: 1.0 });
    expect(clamped.x).toBe(0);
    expect(clamped.y).toBe(0);
    expect(clamped.scale).toBe(1.0);
  });

  it("preserves downward and rightward negative offsets", () => {
    const clamped = ViewportManager.clampTopLeftAnchor({ x: -320, y: -640, scale: 1.25 });
    expect(clamped.x).toBe(-320);
    expect(clamped.y).toBe(-640);
    expect(clamped.scale).toBe(1.25);
  });
});
