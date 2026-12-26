import { IPlatformAdapter } from "./IPlatformAdapter";
import { MemoryPlatformAdapter } from "./MemoryPlatformAdapter";

export class PlatformManager {
  private static instance: IPlatformAdapter | null = null;

  public static getAdapter(): IPlatformAdapter {
    if (!this.instance) {
      this.instance = new MemoryPlatformAdapter();
    }
    return this.instance;
  }

  public static setAdapter(adapter: IPlatformAdapter | null): void {
    this.instance = adapter;
  }
}
