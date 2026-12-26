import { settingsService } from "../shared/settings.service";
import { ChromeStorage } from "../shared/storage.interface";

const BOARD_TOP_MARGIN_CLASS = "bug-board-top-margin";

class LayoutService {
  public init() {
    settingsService.getFeaturesFlags([ChromeStorage.boardTopMargin], (result) => {
      this.setTopMargin(result.boardTopMargin ?? 0);
    });
  }

  private setTopMargin(margin: number) {
    document.documentElement.style.setProperty(
      "--bugBoardTopMargin",
      `${margin}px`
    );
    document.documentElement.classList.toggle(
      BOARD_TOP_MARGIN_CLASS,
      margin > 0
    );
  }
}

export const layoutService = new LayoutService();
