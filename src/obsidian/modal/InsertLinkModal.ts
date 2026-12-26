import { App, Modal, Setting } from "obsidian";

/**
 * Clean Obsidian modal replacing browser `window.prompt()` (unsupported in Electron)
 * when inserting wikilinks or external URLs from the ribbon.
 */
export class InsertLinkModal extends Modal {
  private urlValue = "";

  constructor(
    app: App,
    private onSubmit: (url: string) => void
  ) {
    super(app);
  }

  public onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("onenote-insert-link-modal");

    new Setting(contentEl).setName("Insert link").setHeading();

    new Setting(contentEl)
      .setName("Link target")
      .setDesc("Enter a note wikilink (e.g. [[Note Name]]) or web URL (https://).")
      .addText((text) => {
        text.setPlaceholder("[[Note Name]] or https://example.com").onChange((val) => {
          this.urlValue = val;
        });
        text.inputEl.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            this.submitAndClose();
          }
        });
        window.setTimeout(() => text.inputEl.focus(), 10);
      });

    new Setting(contentEl)
      .addButton((btn) =>
        btn
          .setButtonText("Insert")
          .setCta()
          .onClick(() => this.submitAndClose())
      )
      .addButton((btn) =>
        btn.setButtonText("Cancel").onClick(() => {
          this.close();
        })
      );
  }

  private submitAndClose(): void {
    const trimmed = this.urlValue.trim();
    this.close();
    if (trimmed) {
      this.onSubmit(trimmed);
    }
  }

  public onClose(): void {
    this.contentEl.empty();
  }
}
