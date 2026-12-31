import { audioService } from "../shared/audio.service";
import { settingsService } from "../shared/settings.service";
import { partnerNotationService } from "./partner-notation.service";

const BOX_ID = "partnerSuggestionBox";
const CONTENT_CLASS = "partner-suggestion__content";
const TOAST_ID = "partnerSuggestionToast";
const TOAST_DURATION = 3000;

class PartnerSuggestionService {
  private isEnabled = false;
  private gameStarted = false;
  private toastTimeout?: number;

  init() {
    document.addEventListener("bugGameStarted", () => {
      this.gameStarted = true;
      this.createBox();
      this.clear();
    });

    document.addEventListener("animationstart", (event: AnimationEvent) => {
      if (event.animationName !== "partnerBoardAppear") {
        return;
      }

      this.gameStarted = true;
      this.createBox();
    });

    settingsService.getFeaturesFlags(
      ["hidePartnerSuggestions", "hidePartnerRequests"],
      (result) => {
        this.isEnabled = !(
          result.hidePartnerSuggestions ?? result.hidePartnerRequests
        );
        this.createBox();
      }
    );
  }

  handleMessage(message: string) {
    const san = partnerNotationService.translateReceived(message);

    if (!san) {
      return;
    }

    const content = document.querySelector(`#${BOX_ID} .${CONTENT_CLASS}`);

    if (!content) {
      return;
    }

    content.replaceWith(this.createContent(san));
    this.showToast(san);
    audioService.playSuggestion();
  }

  private showToast(san: string) {
    this.hideToast();

    const anchor =
      document.querySelector(".board-layout-top .cc-user-block-component") ??
      document.querySelector(".board-layout-top");

    if (!anchor) {
      return;
    }

    const { left, top, height } = anchor.getBoundingClientRect();
    const toast = document.createElement("div");
    toast.id = TOAST_ID;
    toast.setAttribute("aria-hidden", "true");
    toast.textContent = `Partner: ${san}`;
    toast.style.left = `${left}px`;
    toast.style.top = `${top + height / 2}px`;
    document.body.appendChild(toast);

    this.toastTimeout = window.setTimeout(
      () => this.hideToast(),
      TOAST_DURATION
    );
  }

  private hideToast() {
    window.clearTimeout(this.toastTimeout);
    document.getElementById(TOAST_ID)?.remove();
  }

  private clear() {
    this.hideToast();
    document
      .querySelector(`#${BOX_ID} .${CONTENT_CLASS}`)
      ?.replaceWith(this.createContent());
  }

  private createBox() {
    if (
      !this.isEnabled ||
      !this.gameStarted ||
      document.getElementById(BOX_ID)
    ) {
      return;
    }

    const container = document.querySelector("#board-layout-pieces");

    if (!container) {
      return;
    }

    const title = document.createElement("div");
    title.textContent = "Partner suggests";

    const box = document.createElement("div");
    box.id = BOX_ID;
    box.setAttribute("role", "status");
    box.append(title, this.createContent());

    container.appendChild(box);
  }

  private createContent(san = "") {
    const content = document.createElement("div");
    content.className = CONTENT_CLASS;
    content.textContent = san;

    return content;
  }
}

export const partnerSuggestionService = new PartnerSuggestionService();
