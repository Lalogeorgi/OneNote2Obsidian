import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

describe("Obsidian Review Risk & Bundle Compliance (main.js & styles.css)", () => {
  const rootDir = path.resolve(__dirname, "../..");
  const mainJsPath = path.join(rootDir, "main.js");
  const stylesPath = path.join(rootDir, "styles.css");
  const lockPath = path.join(rootDir, "package-lock.json");

  it("production main.js contains zero high-risk Obsidian review triggers", () => {
    expect(fs.existsSync(mainJsPath)).toBe(true);
    const code = fs.readFileSync(mainJsPath, "utf8");

    // 1. Zero dynamic code execution
    expect([...code.matchAll(/\beval\s*\(/g)].length).toBe(0);
    expect([...code.matchAll(/\bnew\s+Function\s*\(/g)].length).toBe(0);
    expect([...code.matchAll(/(?<![a-zA-Z0-9_$.])Function\s*\(/g)].length).toBe(0);

    // 2. Zero direct Node filesystem or Electron remote requires
    expect([...code.matchAll(/require\s*\(\s*['"](?:node:)?fs(?:\/promises)?['"]\s*\)/g)].length).toBe(0);
    expect([...code.matchAll(/require\s*\(\s*['"](?:node:)?os['"]\s*\)/g)].length).toBe(0);
    expect([...code.matchAll(/require\s*\(\s*['"](?:node:)?path['"]\s*\)/g)].length).toBe(0);
    expect([...code.matchAll(/require\s*\??\.\s*\(\s*['"]electron['"]\s*\)/g)].length).toBe(0);
    expect([...code.matchAll(/require\s*\(\s*['"]electron['"]\s*\)/g)].length).toBe(0);

    // 3. Zero network fetch / XHR / WebSocket calls
    expect([...code.matchAll(/(?<![a-zA-Z0-9_$.])fetch\s*\(/g)].length).toBe(0);
    expect([...code.matchAll(/\bXMLHttpRequest\b/g)].length).toBe(0);

    // 4. Zero vault.getFiles() enumeration and zero direct vault.adapter.* calls
    expect([...code.matchAll(/\.getFiles\s*\(/g)].length).toBe(0);
    expect([...code.matchAll(/\.adapter\./g)].length).toBe(0);

    // 5. Zero browser prompt() calls (throws in Electron)
    expect([...code.matchAll(/(?<![a-zA-Z0-9_$.])prompt\s*\(/g)].length).toBe(0);
  });

  it("styles.css does not contain unscoped global popout header or bare .is-hidden overrides", () => {
    const css = fs.readFileSync(stylesPath, "utf8");
    expect(css).not.toMatch(/^\.workspace-leaf\.mod-popout\s+\.view-header\s*\{/m);
    expect(css).not.toMatch(/^\.is-hidden\s*,/m);
  });

  it("package-lock.json resolves @xmldom/xmldom outside vulnerable <=0.8.14 range", () => {
    const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
    const xmldom = lock.packages?.["node_modules/@xmldom/xmldom"];
    if (xmldom?.version) {
      const [maj, min, pat] = String(xmldom.version).split(".").map(Number);
      const isPatched =
        (maj ?? 0) > 0 || ((maj ?? 0) === 0 && ((min ?? 0) > 8 || ((min ?? 0) === 8 && (pat ?? 0) >= 15)));
      expect(isPatched).toBe(true);
    }
  });
});
