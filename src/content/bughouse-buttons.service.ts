import { settingsService } from "../shared/settings.service";
import { bughouseMessageService } from "./bughouse-message.service";

class BughouseButtonsService {
  private containerBoxId = "board-layout-main";
  private buttonsBoxId = "bughouse-buttons-box";
  private leftButtonsBoxId = "bughouse-buttons-left-box";

  private hideButtons = false;
  private hideLeftButtons = false;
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
      ["hideButtons", "hideLeftButtons"],
      (result) => {
        this.hideButtons = result.hideButtons ?? false;
        this.hideLeftButtons = result.hideLeftButtons ?? false;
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

    const leftButtonsBox = document.getElementById(this.leftButtonsBoxId);

    if (!this.hideLeftButtons && !leftButtonsBox) {
      this.createBughouseLeftButtons();
    }
  }

  createBughouseButtons() {
    const container = document.getElementById(this.containerBoxId);

    if (!container) {
      return;
    }

    const buttonNames = [
      "sit(1)",
      "+",
      "+Q",
      "+N",
      "+R",
      "+B",
      "+P",
      "ok now (Xrequests)",
      "Coming",
      "Yes",
      "go(2)",
      "-",
      "-Q",
      "-N",
      "-R",
      "-B",
      "-P",
      "X own",
      "Hard",
      "No",
      "I sit",
      "Fast",
      "Diags",
      "No diags",
      "Heavy",
      "No heavy",
      "Mates him",
      "Mates me",
      "Maybe",
      "OK",
    ];

    const box = document.createElement("div");
    box.classList.add("bughouse-box");
    box.classList.add("bughouse-bottom-box");
    box.setAttribute("id", this.buttonsBoxId);

    for (const buttonName of buttonNames) {
      const button = document.createElement("button");
      button.innerHTML = buttonName;

      if (buttonName.length > 1) {
        if (buttonName.startsWith("+")) {
          button.classList.add("bugbutton");
          button.classList.add(
            `bugbutton-yes-${buttonName.charAt(1).toLowerCase()}`
          );
        }

        if (buttonName.startsWith("-")) {
          button.classList.add("bugbutton");
          button.classList.add(
            `bugbutton-no-${buttonName.charAt(1).toLowerCase()}`
          );
        }
      }

      button.addEventListener("click", () => {
        bughouseMessageService.makeAction(buttonName);
      });

      box.appendChild(button);
    }

    container.appendChild(box);
  }

  createBughouseLeftButtons() {
    const container = document.querySelector("#board-layout-pieces");

    if (!container) {
      return;
    }

    const buttonNames = [
      "Cake",
      "NICE",
      "BRB",
      "Sorry",
      "GREAT",
      "My Bad",
      "STRONG",
      "SO BAD",
    ];

    const box = document.createElement("div");
    box.classList.add("bughouse-left-box");
    box.classList.add("bughouse-box");
    box.setAttribute("id", this.leftButtonsBoxId);

    for (const buttonName of buttonNames) {
      const button = document.createElement("button");
      button.innerHTML = buttonName;

      if (buttonName.length > 1) {
        if (buttonName.startsWith("+")) {
          button.classList.add("bugbutton");
          button.classList.add(
            `bugbutton-yes-${buttonName.charAt(1).toLowerCase()}`
          );
        }

        if (buttonName.startsWith("-")) {
          button.classList.add("bugbutton");
          button.classList.add(
            `bugbutton-no-${buttonName.charAt(1).toLowerCase()}`
          );
        }
      }

      button.addEventListener("click", () => {
        bughouseMessageService.makeAction(buttonName);
      });

      box.appendChild(button);
    }

    container.appendChild(box);
  }
}

export const bughouseButtonsService = new BughouseButtonsService();
