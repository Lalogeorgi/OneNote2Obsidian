export function normalizePath(path: string): string {
  return path.replace(/\\/g, "/").replace(/\/+/g, "/").replace(/^\/+/, "").replace(/\/+$/, "");
}

export class TAbstractFile {
  public path: string;
  public name: string;
  public parent: TFolder | null = null;

  constructor(path: string) {
    this.path = normalizePath(path);
    const idx = this.path.lastIndexOf("/");
    this.name = idx >= 0 ? this.path.slice(idx + 1) : this.path;
  }
}

export class TFile extends TAbstractFile {
  public basename: string;
  public extension: string;

  constructor(path: string) {
    super(path);
    const dot = this.name.lastIndexOf(".");
    if (dot > 0) {
      this.basename = this.name.slice(0, dot);
      this.extension = this.name.slice(dot + 1);
    } else {
      this.basename = this.name;
      this.extension = "";
    }
  }
}

export class TFolder extends TAbstractFile {
  public children: TAbstractFile[] = [];

  constructor(path: string, children: TAbstractFile[] = []) {
    super(path);
    this.children = children;
    for (const c of children) {
      c.parent = this;
    }
  }
}

export class Notice {
  public message: string;
  constructor(message: string) {
    this.message = message;
  }
}

export class Menu {
  public items: Array<{ title?: string }> = [];
  addItem(cb: (item: { setTitle: (t: string) => unknown; setIcon: (i: string) => unknown; onClick: (fn: () => void) => unknown }) => void): this {
    const entry: { title?: string } = {};
    const api = {
      setTitle(t: string) {
        entry.title = t;
        return api;
      },
      setIcon() {
        return api;
      },
      onClick() {
        return api;
      },
    };
    cb(api);
    this.items.push(entry);
    return this;
  }
}

export class Setting {
  public containerEl: HTMLElement;
  constructor(containerEl: HTMLElement) {
    this.containerEl = containerEl;
  }
  setName(): this {
    return this;
  }
  setDesc(): this {
    return this;
  }
  setHeading(): this {
    return this;
  }
  addText(cb: (text: { inputEl: HTMLInputElement; setPlaceholder: (s: string) => unknown; setValue: (s: string) => unknown; onChange: (fn: (v: string) => void) => unknown }) => void): this {
    const inputEl = document.createElement("input");
    const api = {
      inputEl,
      setPlaceholder() {
        return api;
      },
      setValue() {
        return api;
      },
      onChange() {
        return api;
      },
    };
    cb(api);
    return this;
  }
  addToggle(cb: (toggle: { setValue: (b: boolean) => unknown; onChange: (fn: (v: boolean) => void) => unknown }) => void): this {
    const api = {
      setValue() {
        return api;
      },
      onChange() {
        return api;
      },
    };
    cb(api);
    return this;
  }
  addDropdown(cb: (dd: { addOption: (k: string, v: string) => unknown; setValue: (s: string) => unknown; onChange: (fn: (v: string) => void) => unknown }) => void): this {
    const api = {
      addOption() {
        return api;
      },
      setValue() {
        return api;
      },
      onChange() {
        return api;
      },
    };
    cb(api);
    return this;
  }
  addButton(cb: (btn: { setButtonText: (s: string) => unknown; setCta: () => unknown; onClick: (fn: () => void) => unknown }) => void): this {
    const api = {
      setButtonText() {
        return api;
      },
      setCta() {
        return api;
      },
      onClick() {
        return api;
      },
    };
    cb(api);
    return this;
  }
}

export class Modal {
  public app: unknown;
  public contentEl: HTMLElement;
  constructor(app: unknown) {
    this.app = app;
    this.contentEl = document.createElement("div");
  }
  open(): void {}
  close(): void {}
  onOpen(): void {}
  onClose(): void {}
}

export class PluginSettingTab {
  public app: unknown;
  public plugin: unknown;
  public containerEl: HTMLElement;
  constructor(app: unknown, plugin: unknown) {
    this.app = app;
    this.plugin = plugin;
    this.containerEl = document.createElement("div");
  }
  display(): void {}
}

export class WorkspaceLeaf {
  public view: unknown = null;
  public containerEl: HTMLElement = document.createElement("div");
  detach(): void {}
  async setViewState(): Promise<void> {}
}

export class ItemView {
  public leaf: WorkspaceLeaf;
  public app: unknown;
  public containerEl: HTMLElement = document.createElement("div");
  public contentEl: HTMLElement = document.createElement("div");
  constructor(leaf: WorkspaceLeaf) {
    this.leaf = leaf;
  }
  getViewType(): string {
    return "";
  }
  getDisplayText(): string {
    return "";
  }
  onResize(): void {}
  async setState(): Promise<void> {}
  getState(): Record<string, unknown> {
    return {};
  }
}

export class Plugin {
  public app: unknown;
  public manifest: unknown;
  public registeredCommands: Array<{ id: string; name: string; hotkeys?: unknown[] }> = [];
  constructor(app?: unknown, manifest?: unknown) {
    this.app = app;
    this.manifest = manifest;
  }
  addCommand(cmd: { id: string; name: string; hotkeys?: unknown[] }): void {
    this.registeredCommands.push(cmd);
  }
  addRibbonIcon(): HTMLElement {
    return document.createElement("div");
  }
  addSettingTab(): void {}
  registerView(): void {}
  registerEvent(): void {}
  registerDomEvent(): void {}
  registerObsidianProtocolHandler(): void {}
  async loadData(): Promise<unknown> {
    return {};
  }
  async saveData(): Promise<void> {}
}
