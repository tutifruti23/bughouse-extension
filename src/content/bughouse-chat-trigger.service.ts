import { settingsService } from "../shared/settings.service";
import { ChromeStorage } from "../shared/storage.interface";

class BughouseChatTriggerService {
  init() {
    settingsService.getFeaturesFlags(
      [ChromeStorage.hideBughouseChat],
      (result) => {
        if (result.hideBughouseChat) {
          return;
        }

        const newEvent = new Event("loadBughouseChat");

        document.dispatchEvent(newEvent);
      }
    );
  }
}

export const bughouseChatTriggerService = new BughouseChatTriggerService();
