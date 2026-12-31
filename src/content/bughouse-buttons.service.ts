import { EXTRA_PHRASE_BUTTONS, PHRASE_BUTTONS } from "../shared/phrase-buttons";
import { settingsService } from "../shared/settings.service";
import { ButtonsLayout } from "../shared/storage.interface";
import { bughouseMessageService } from "./bughouse-message.service";

interface BughouseButton {
  action: string;
  label?: string;
  className?: string;
}

const PIECES = ["q", "n", "r", "b", "p"];

const createPieceButtons = (
  sign: string,
  modifier: string
): BughouseButton[] => [
  { action: sign, className: `bugbutton ${modifier}` },
  ...PIECES.map((piece) => ({
    action: `${sign}${piece.toUpperCase()}`,
    label: "",
    className: `bugbutton ${modifier} bugbutton-${piece}`,
  })),
];

const TURN_BUTTONS: BughouseButton[] = [
  { action: "sit(1)", label: "Sit", className: "bugbutton-sit" },
  { action: "go(2)", label: "Go", className: "bugbutton-go" },
];

const PIECE_BUTTONS: BughouseButton[] = [
  ...createPieceButtons("+", "bugbutton-yes"),
  ...createPieceButtons("-", "bugbutton-no"),
];

class BughouseButtonsService {
  private containerBoxId = "board-layout-main";
  private buttonsBoxId = "bughouse-buttons-box";

  private hideButtons = false;
  private buttonsLayout = ButtonsLayout.compact;
  private hiddenPhrases: string[] = [];
  private extraPhrases: string[] = [];
  private flagsLoaded = false;
  private gameStarted = false;

  init() {
    // bugGameStarted fires on the first frame after the extension CSS is injected,
    // which can happen before chrome.storage resolves - listen before reading flags.
    document.addEventListener(
      "bugGameStarted",
      () => {
        this.gameStarted = true;

        this.applyBughouseButtons();
      },
      false
    );

    // Reloading mid-game may never render the game start chat message,
    // but the partner board always renders.
    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => {
        if (event?.animationName !== "partnerBoardAppear") {
          return;
        }

        this.gameStarted = true;

        this.applyBughouseButtons();
      },
      false
    );

    settingsService.getFeaturesFlags(
      ["hideButtons", "buttonsLayout", "hiddenPhrases", "extraPhrases"],
      (result) => {
        this.hideButtons = result.hideButtons ?? false;
        this.buttonsLayout = result.buttonsLayout ?? ButtonsLayout.compact;
        this.hiddenPhrases = result.hiddenPhrases ?? [];
        this.extraPhrases = result.extraPhrases ?? [];
        this.flagsLoaded = true;

        this.applyBughouseButtons();
      }
    );
  }

  applyBughouseButtons() {
    if (!this.flagsLoaded || !this.gameStarted) {
      return;
    }

    const buttonsBox = document.getElementById(this.buttonsBoxId);

    if (!this.hideButtons && !buttonsBox) {
      this.createBughouseButtons();
    }
  }

  createBughouseButtons() {
    const container = document.getElementById(this.containerBoxId);

    if (!container) {
      return;
    }

    const box = document.createElement("div");
    box.classList.add(
      "bughouse-box",
      "bughouse-bottom-box",
      `bughouse-bottom-box--${this.buttonsLayout}`
    );
    box.setAttribute("id", this.buttonsBoxId);

    box.append(
      this.createZone("turn", TURN_BUTTONS),
      this.createZone("pieces", PIECE_BUTTONS)
    );

    const visiblePhrases = PHRASE_BUTTONS.filter(
      ({ action }) => !this.hiddenPhrases.includes(action)
    );

    if (visiblePhrases.length) {
      box.append(this.createZone("phrases", visiblePhrases));
    }

    const visibleExtraPhrases = EXTRA_PHRASE_BUTTONS.filter(({ action }) =>
      this.extraPhrases.includes(action)
    );

    if (visibleExtraPhrases.length) {
      box.append(this.createZone("extra", visibleExtraPhrases));
    }

    container.appendChild(box);
  }

  private createZone(name: string, buttons: BughouseButton[]) {
    const zone = document.createElement("div");
    zone.classList.add("bughouse-zone", `bughouse-zone--${name}`);
    zone.append(...buttons.map((button) => this.createButton(button)));

    return zone;
  }

  private createButton({ action, label, className }: BughouseButton) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className ?? "";
    button.textContent = label ?? action;

    if (label === "") {
      button.setAttribute("aria-label", action);
    }

    button.addEventListener("click", () => {
      bughouseMessageService.makeAction(action);
    });

    return button;
  }
}

export const bughouseButtonsService = new BughouseButtonsService();
