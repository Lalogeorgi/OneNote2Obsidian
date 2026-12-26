import { normalizePath, TFile, TFolder, Vault } from "obsidian";

/**
 * Ensures every segment of a folder path exists in the Obsidian vault using
 * only the high-level Vault API (never direct vault.adapter calls).
 */
export async function ensureFolderPath(vault: Vault, rawFolderPath: string): Promise<void> {
  const normalized = normalizePath(rawFolderPath);
  if (!normalized || normalized === "/" || normalized === ".") {
    return;
  }

  const parts = normalized.split("/").filter(Boolean);
  let currentPath = "";
  for (const part of parts) {
    currentPath = currentPath ? `${currentPath}/${part}` : part;
    const existing = vault.getAbstractFileByPath(currentPath);
    if (!existing) {
      try {
        await vault.createFolder(currentPath);
      } catch {
        // Ignore race condition if folder was created concurrently
      }
    }
  }
}

/**
 * Creates or updates a text file in the vault via the high-level Vault API.
 */
export async function upsertVaultTextFile(
  vault: Vault,
  rawPath: string,
  content: string
): Promise<TFile> {
  const normalized = normalizePath(rawPath);
  const lastSlash = normalized.lastIndexOf("/");
  if (lastSlash > 0) {
    await ensureFolderPath(vault, normalized.slice(0, lastSlash));
  }

  const existing = vault.getAbstractFileByPath(normalized);
  if (existing instanceof TFile) {
    await vault.modify(existing, content);
    return existing;
  }

  return await vault.create(normalized, content);
}

/**
 * Creates or updates a binary file in the vault via the high-level Vault API.
 */
export async function upsertVaultBinaryFile(
  vault: Vault,
  rawPath: string,
  data: Uint8Array | ArrayBuffer
): Promise<TFile> {
  const normalized = normalizePath(rawPath);
  const lastSlash = normalized.lastIndexOf("/");
  if (lastSlash > 0) {
    await ensureFolderPath(vault, normalized.slice(0, lastSlash));
  }

  const buffer: ArrayBuffer =
    data instanceof Uint8Array
      ? (data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer)
      : data;

  const existing = vault.getAbstractFileByPath(normalized);
  if (existing instanceof TFile) {
    await vault.modifyBinary(existing, buffer);
    return existing;
  }

  return await vault.createBinary(normalized, buffer);
}

/**
 * Recursively collects TFiles within a specific TFolder without calling
 * vault.getFiles() (avoids global vault enumeration).
 */
export function collectFilesInFolder(folder: TFolder): TFile[] {
  const results: TFile[] = [];
  const stack: TFolder[] = [folder];

  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const child of current.children) {
      if (child instanceof TFile) {
        results.push(child);
      } else if (child instanceof TFolder) {
        stack.push(child);
      }
    }
  }

  return results;
}

/**
 * Collects TFiles inside a named vault subfolder if it exists.
 */
export function collectFilesByFolderPath(vault: Vault, folderPath: string): TFile[] {
  const normalized = normalizePath(folderPath);
  if (!normalized || normalized === "/" || normalized === ".") {
    return [];
  }
  const abstract = vault.getAbstractFileByPath(normalized);
  if (abstract instanceof TFolder) {
    return collectFilesInFolder(abstract);
  }
  return [];
}
