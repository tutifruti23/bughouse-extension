class GameStartService {
  init() {
    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => {
        if (event?.animationName !== "gameStartAppear") {
          return;
        }

        this.onGameStartHandler();
      },
      false
    );
  }

  onGameStartHandler() {
    const messageElem = document.querySelector(
      ".game-start-message-component"
    ) as HTMLDivElement | null;

    if (!messageElem) {
      return;
    }

    messageElem.classList.remove("game-start-message-component");
    messageElem.classList.add("chat-message-component");

    const numberOfUsers = messageElem.querySelectorAll(".username");

    if (numberOfUsers.length <= 2) {
      const newEvent = new Event("normalGameStarted");

      document.dispatchEvent(newEvent);

      return;
    }

    const newEvent = new Event("bugGameStarted");

    document.dispatchEvent(newEvent);
  }
}

export const gameStartService = new GameStartService();
