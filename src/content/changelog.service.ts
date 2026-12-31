import { CHANGELOG_ENTRIES, CHANGELOG_ID } from "../shared/changelog";
import { settingsService } from "../shared/settings.service";

const DIALOG_ID = "bughouseChangelog";

class ChangelogService {
  private gameStarted = false;

  init() {
    if (window.location.pathname.startsWith("/variants")) {
      return;
    }

    document.addEventListener("bugGameStarted", () => this.onGameStarted());
    document.addEventListener("animationstart", (event: AnimationEvent) => {
      if (event.animationName === "partnerBoardAppear") {
        this.onGameStarted();
      }
    });

    settingsService.getFeaturesFlags(["seenChangelog"], (result) => {
      if (this.gameStarted || result.seenChangelog === CHANGELOG_ID) {
        return;
      }

      this.open();
    });
  }

  private onGameStarted() {
    this.gameStarted = true;
    document.getElementById(DIALOG_ID)?.remove();
  }

  private open() {
    const title = document.createElement("h2");
    title.id = `${DIALOG_ID}Title`;
    title.textContent = "What's new in the Bughouse extension";

    const list = document.createElement("div");
    list.className = "changelog__list";
    list.append(...CHANGELOG_ENTRIES.map((entry) => this.createEntry(entry)));

    const button = document.createElement("button");
    button.type = "button";
    button.autofocus = true;
    button.textContent = "Got it";

    const dialog = document.createElement("dialog");
    dialog.id = DIALOG_ID;
    dialog.setAttribute("aria-labelledby", title.id);
    dialog.append(title, list, button);

    button.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      settingsService.setFeaturesFlags({ seenChangelog: CHANGELOG_ID });
      dialog.remove();
    });

    document.body.appendChild(dialog);
    dialog.showModal();
  }

  private createEntry({
    title,
    description,
    image,
  }: (typeof CHANGELOG_ENTRIES)[number]) {
    const heading = document.createElement("h3");
    heading.textContent = title;

    const text = document.createElement("p");
    text.textContent = description;

    const picture = document.createElement("img");
    picture.src = chrome.runtime.getURL(`changelog/${image}`);
    picture.alt = "";

    const entry = document.createElement("section");
    entry.append(heading, text, picture);

    return entry;
  }
}

export const changelogService = new ChangelogService();
