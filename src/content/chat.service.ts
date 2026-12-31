import { helperService } from "../shared/helper.service";

const DRAFT_SYNC_DELAY = 50;

class ChatService {
  async sendChatMessage(message: string) {
    const selector = `.chat-input-component input`;

    const chatInput = document.querySelector(selector) as HTMLInputElement;

    if (!chatInput) {
      console.error("no chat input found");
      return;
    }

    chatInput.focus({ preventScroll: true });
    this.setInputValue(chatInput, message);

    // chess.com reads the draft from its parent component, which only updates on the next render.
    await helperService.waitTick(DRAFT_SYNC_DELAY);

    this.triggerKeyoardActionOverElement("keyup", chatInput);

    this.setInputValue(chatInput, "");
    chatInput.blur();
  }

  // @TODO add types
  clickBughouseAction(id: string) {
    const action = document.querySelector(
      `.bughouse-emoticons-emoticon.bughouse-emoticon.bughouse-emoticon-${id}`
    ) as HTMLButtonElement;

    if (!action) {
      return;
    }

    action.click();
  }

  private setInputValue(chatInput: HTMLInputElement, value: string) {
    chatInput.value = value;
    chatInput.dispatchEvent(new Event("input"));
  }

  private triggerKeyoardActionOverElement(action: string, element: Element) {
    const data = {
      key: "Enter",
      code: "Enter",
      which: 13,
      keyCode: 13,
      bubbles: true,
      cancelable: true,
    };

    const keyUp = new KeyboardEvent(action, data);

    element.dispatchEvent(keyUp);
  }
}

export const chatService = new ChatService();
