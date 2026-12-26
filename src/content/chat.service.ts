class ChatService {
  sendChatMessage(message: string) {
    const selector = `.chat-input-component input`;

    const chatInput = document.querySelector(selector) as HTMLInputElement;

    if (!chatInput) {
      console.error("no chat input found");
      return;
    }

    chatInput.focus();
    chatInput.value = message;
    chatInput.dispatchEvent(new Event("change"));
    chatInput.dispatchEvent(new Event("input"));

    this.triggerKeyoardActionOverElement("keyup", chatInput);

    setTimeout(() => {
      chatInput.value = "";
      chatInput.blur();
    }, 200);

    setTimeout(() => {
      chatInput.blur();
    }, 1000);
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
