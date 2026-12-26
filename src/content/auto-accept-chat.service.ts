class AutoAcceptChatService {
  init() {
    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => {
        if (event.animationName !== "autoAcceptChatEvent") {
          return;
        }

        this.autoAcceptChat();
      },
      false
    );
  }

  private autoAcceptChat() {
    const buttons = Array.from(
      document.querySelectorAll(`.chat-request-buttons button`)
    ) as HTMLButtonElement[];

    if (!buttons.length) {
      return;
    }

    buttons[0].click();
  }
}

export const autoAcceptChatService = new AutoAcceptChatService();
