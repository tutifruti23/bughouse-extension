import { helperService } from "../shared/helper.service";

const BUGHOUSE_LABEL = "Bughouse";
const SEEK_MINUTES = [2, 3];

class SeekButtonsService {
  init() {
    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => this.createSeekButtons(event),
      false
    );

    this.createSeekButtons();
  }

  private createSeekButtons(event?: AnimationEvent) {
    if (event && event.animationName !== "seekSectionAppearEvent") {
      return;
    }

    const container = document.querySelector(".new-game-component");

    if (!container || container.querySelector(".seek-buttons")) {
      return;
    }

    const box = document.createElement("div");
    box.classList.add("seek-buttons");

    SEEK_MINUTES.forEach((minutes) =>
      box.appendChild(this.createSingleButton(minutes))
    );

    container.insertBefore(box, container.firstChild);
  }

  private createSingleButton(minutes: number) {
    const button = document.createElement("button");
    button.type = "button";
    button.id = `seekButton${minutes}`;
    button.textContent = `Bughouse ${minutes} min`;

    button.addEventListener("click", () => this.seek(minutes));

    return button;
  }

  private async seek(minutes: number) {
    const panel = await this.openCustomGamePanel();

    if (!panel) {
      return;
    }

    await this.selectBughouse(panel);
    await this.selectCustomTime(panel, minutes);

    this.startGame(panel);
  }

  private async openCustomGamePanel() {
    const openPanel = document.querySelector(".custom-game-component");

    if (openPanel) {
      return openPanel;
    }

    const customChallengeButton = document.querySelector<HTMLButtonElement>(
      ".new-game-secondaryCta button"
    );

    if (!customChallengeButton) {
      return null;
    }

    customChallengeButton.click();

    return helperService.waitFor(() =>
      document.querySelector(".custom-game-component")
    );
  }

  private async selectBughouse(panel: Element) {
    const variantDropdown = this.getVariantDropdown(panel);

    if (variantDropdown?.textContent?.trim() === BUGHOUSE_LABEL) {
      return;
    }

    variantDropdown?.click();

    const bughouseOption = await helperService.waitFor(() =>
      this.findVariantOption(panel, BUGHOUSE_LABEL)
    );

    bughouseOption?.click();

    await helperService.waitFor(
      () =>
        this.getVariantDropdown(panel)?.textContent?.trim() === BUGHOUSE_LABEL
    );
  }

  private async selectCustomTime(panel: Element, minutes: number) {
    if (!panel.querySelector(".time-selector-section-component")) {
      this.getTimeDropdown(panel)?.click();

      await helperService.waitFor(() =>
        panel.querySelector(".time-selector-section-component")
      );
    }

    if (!panel.querySelector(".time-selector-custom-component")) {
      const moreTimeControls = await helperService.waitFor(() =>
        panel.querySelector<HTMLButtonElement>(
          ".toggle-custom-game-component button"
        )
      );

      moreTimeControls?.click();
    }

    const form = await helperService.waitFor(() =>
      panel.querySelector(".time-selector-custom-component")
    );

    if (!form) {
      return;
    }

    const minutesInput = form.querySelector<HTMLInputElement>("input");

    if (!minutesInput) {
      return;
    }

    minutesInput.value = minutes.toString();
    minutesInput.dispatchEvent(new Event("input", { bubbles: true }));

    form.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();

    await helperService.waitFor(
      () => !panel.querySelector(".time-selector-section-component")
    );
  }

  private startGame(panel: Element) {
    panel
      .querySelector<HTMLButtonElement>(
        ':scope > button[data-variant="primary"]'
      )
      ?.click();
  }

  private getVariantDropdown(panel: Element) {
    return this.getGameTypeDropdowns(panel)[0];
  }

  private getTimeDropdown(panel: Element) {
    return this.getGameTypeDropdowns(panel)[1];
  }

  private getGameTypeDropdowns(panel: Element) {
    const gameTypeField = Array.from(
      panel.querySelectorAll(".custom-game-field-component")
    ).find(
      (field) =>
        field.querySelectorAll("button.cc-dropdown-button-component").length >=
        2
    );

    return Array.from(
      gameTypeField?.querySelectorAll<HTMLButtonElement>(
        "button.cc-dropdown-button-component"
      ) ?? []
    );
  }

  private findVariantOption(panel: Element, label: string) {
    return Array.from(
      panel.querySelectorAll<HTMLButtonElement>(
        ".selector-button-option-button"
      )
    ).find(
      (option) =>
        option
          .querySelector(".selector-button-option-label")
          ?.textContent?.trim() === label
    );
  }
}

export const seekButtonsService = new SeekButtonsService();
