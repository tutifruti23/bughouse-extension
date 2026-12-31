import { helperService } from "../shared/helper.service";
import { settingsService } from "../shared/settings.service";
import { bughouseMessageService } from "./bughouse-message.service";
import { partnerRequestService } from "./partner-requests.service";

class KeyClicksService {
  init() {
    settingsService.getFeaturesFlags(
      ["sitKey", "goKey", "clearMarksKey"],
      (result) => {
        const sitKey = result.sitKey ?? "1";
        const goKey = result.goKey ?? "2";
        const clearMarksKey = result.clearMarksKey ?? "3";

        window.addEventListener("keydown", (event) => {
          if (helperService.isTyping()) {
            return;
          }

          switch (event.key) {
            case sitKey:
              bughouseMessageService.makeAction("sit");
              return;
            case goKey:
              bughouseMessageService.makeAction("go");
              return;
            case clearMarksKey:
              partnerRequestService.handleClearMarks();
              return;
          }
        });
      }
    );
  }
}

export const keyClicksService = new KeyClicksService();
