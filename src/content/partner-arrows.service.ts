import { getSquareFromClass } from "../shared/partner-suggestion";
import { chatService } from "./chat.service";
import { partnerNotationService } from "./partner-notation.service";

class PartnerArrowsService {
  init() {
    document.addEventListener("animationstart", (event: AnimationEvent) =>
      this.handlePartnerMarks(event)
    );
  }

  private handlePartnerMarks(event: AnimationEvent) {
    if (!(event.target instanceof Element)) {
      return;
    }

    if (event.animationName === "arrowAppearEvent") {
      this.sendSuggestion(event.target.getAttribute("data-arrow"));
    }

    if (event.animationName === "squareMarkAppearEvent") {
      const opacity = parseFloat(getComputedStyle(event.target).opacity);

      if (opacity > 0.5) {
        this.sendSuggestion(
          getSquareFromClass(event.target.getAttribute("class") ?? "")
        );
      }
    }
  }

  private sendSuggestion(suggestion: string | null) {
    if (!suggestion) {
      return;
    }

    const message = JSON.stringify([suggestion]);
    partnerNotationService.translateSent(message);
    chatService.sendChatMessage(message);
  }
}

export const partnerArrowsService = new PartnerArrowsService();
