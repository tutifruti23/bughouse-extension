import { audioService } from "../shared/audio.service";
import { bughouseChatParticipantsService } from "./bughouse-chat-participants.service";
import { GameInfo } from "./game-info.interface";

const CHAT_WIDTH_KEY = "bughouse-chat-width";

interface ChatMessage {
  authorId: string;
  body: { content: string };
  createdAt: string;
}

class BughouseChatService {
  private ChatId = "bughouseChat";
  private bughouseChatMyId = "";
  private showBughouseChat = false;
  private bughouseCurrentlyPlaying: string[] = [];

  private chatSocket?: WebSocket;

  init() {
    document.addEventListener(
      "loadBughouseChat",
      () => {
        this.showBughouseChat = true;
      },
      false
    );
    document.addEventListener(
      "bugGameStarted",
      () => this.loadExtensionChat(),
      false
    );

    document.addEventListener(
      "normalGameStarted",
      () => this.hideExtensionChat(),
      false
    );

    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => this.handleChatAnimations(event),
      false
    );
  }

  setChatSocket(socket: WebSocket) {
    if (this.chatSocket) {
      return;
    }
    this.chatSocket = socket;
  }

  handleGameInfo(game: GameInfo) {
    const firstUser = game.players[0];
    const secondUser = game.players[1];

    if (game.status !== "starting") {
      return;
    }

    if (!this.bughouseCurrentlyPlaying.includes(firstUser.id)) {
      this.bughouseCurrentlyPlaying.push(firstUser.id);
    }
    if (!this.bughouseCurrentlyPlaying.includes(secondUser.id)) {
      this.bughouseCurrentlyPlaying.push(secondUser.id);
    }
  }

  handleExtensionChatInfo(data: string) {
    try {
      const preparedData = JSON.parse("[" + data.split("[")[1]);

      if (preparedData[1] !== "chat/club/737009") {
        return;
      }

      if (preparedData.length < 4) {
        return;
      }

      const newMessage = preparedData[3];

      const message = newMessage.data.message;
      const author = newMessage.data.author;
      const chatContainer = document.getElementById(
        "bughouseChatContainer"
      ) as HTMLDivElement;

      this.addBughouseChatMessage(chatContainer, author, message);
      audioService.beep();
    } catch {
    } finally {
    }
  }

  loadExtensionChat() {
    if (!this.showBughouseChat || !this.chatSocket) {
      return;
    }

    this.bughouseCurrentlyPlaying = [];
    const container = document.querySelector("#board-layout-pieces");

    if (!container) {
      return;
    }

    if (document.getElementById(this.ChatId)) {
      return;
    }

    const box = document.createElement("div");

    const tabs = this.createChatTabs();
    box.appendChild(tabs);

    box.setAttribute("id", this.ChatId);
    new ResizeObserver(() => {
      localStorage.setItem(CHAT_WIDTH_KEY, box.clientWidth.toString());
    }).observe(box);

    const savedChatWidth = localStorage.getItem(CHAT_WIDTH_KEY);
    if (savedChatWidth) {
      box.style.setProperty("--savedChatWidth", `${savedChatWidth}px`);
    }

    container.appendChild(box);

    this.createBughouseChat();
    this.createOnlineParticpantsBox();

    this.loadBughouseHistoryChat();
  }

  createChatTabs() {
    const box = document.createElement("div");
    box.classList.add("bughouse-chat__tabs");

    const tab1 = document.createElement("div");
    tab1.classList.add("bughouse-chat__tab");
    tab1.classList.add("bughouse-chat__chat");
    tab1.classList.add("active");
    tab1.innerHTML = "Chat";

    const tab2 = document.createElement("div");
    tab2.classList.add("bughouse-chat__tab");
    tab2.classList.add("bughouse-chat__online");
    tab2.innerHTML = "Online";

    tab1.addEventListener("click", () => {
      tab2.classList.remove("active");
      tab1.classList.add("active");

      const participants = document.getElementById(
        bughouseChatParticipantsService.particpantsBoxId
      );

      if (!participants) {
        return;
      }

      participants.style.zIndex = "-1";
    });

    tab2.addEventListener("click", () => {
      tab1.classList.remove("active");
      tab2.classList.add("active");

      const participants = document.getElementById(
        bughouseChatParticipantsService.particpantsBoxId
      );

      if (!participants) {
        return;
      }

      participants.style.zIndex = "1";
      bughouseChatParticipantsService.updateParticipants();
    });

    box.appendChild(tab1);
    box.appendChild(tab2);

    return box;
  }

  hideExtensionChat() {
    const element = document.getElementById(this.ChatId);

    if (!element) {
      return;
    }

    element.remove();
  }

  private addNoAccessBox() {
    const container = document.getElementById("bughouseChatContainer");

    if (!container) {
      return;
    }

    const boxId = "bughouseChatNoAccess";

    if (document.getElementById(boxId)) {
      return;
    }

    const box = document.createElement("div");
    box.setAttribute("id", boxId);
    box.classList.add("no-access-bughouse-chat");
    box.classList.add("bughouse-chat");
    box.innerHTML =
      "No access, join <a href='https://www.chess.com/club/bughouse-extension'>here</a>";

    container.appendChild(box);
  }

  createBughouseChat() {
    const container = document.getElementById(this.ChatId);

    if (!container) {
      return;
    }

    if (document.getElementById("bughouseChatContainer")) {
      return;
    }

    const chatContainer = document.createElement("div");
    chatContainer.setAttribute("id", "bughouseChatContainer");

    const input = document.createElement("input");
    input.setAttribute("placeholder", "Send a message...");
    input.setAttribute("maxlength", "70");
    input.setAttribute("id", "bughouseChatInput");
    input.addEventListener("keyup", (event: Event) =>
      this.sendBughouseChatMessage(event)
    );

    container.appendChild(chatContainer);
    container.appendChild(input);
  }

  private createOnlineParticpantsBox() {
    const container = document.getElementById(this.ChatId);

    if (!container) {
      return;
    }

    if (
      document.getElementById(bughouseChatParticipantsService.particpantsBoxId)
    ) {
      return;
    }

    const participantsContainer = document.createElement("div");
    participantsContainer.setAttribute(
      "id",
      bughouseChatParticipantsService.particpantsBoxId
    );
    participantsContainer.style.zIndex = "-1";

    container.appendChild(participantsContainer);
  }

  async loadBughouseHistoryChat() {
    const idKey = Object.keys(localStorage).find((lKey) =>
      lKey.startsWith("chesscom-variants-gamePrefs")
    );
    if (idKey) {
      const parts = idKey.split("-");
      this.bughouseChatMyId = parts[parts.length - 1];
    }

    const data = await fetch(
      "https://www.chess.com/service/chat/club/737009/messages?limit=5",
      {
        method: "GET",
        headers: {
          Accept: "application/json, text/plain",
          "Content-Type": "application/json;charset=UTF-8",
        },
      }
    );

    if (data.status !== 200) {
      this.addNoAccessBox();
      return;
    }

    const result = await data.json();

    const chatContainer = document.getElementById(
      "bughouseChatContainer"
    ) as HTMLDivElement;

    chatContainer!.innerHTML = "";

    const messages = result.data.messages;
    const authors = result.data.authors;

    messages.reverse().forEach((message: ChatMessage) => {
      const author = authors[message.authorId];

      this.addBughouseChatMessage(chatContainer, author, message);
    });

    this.chatSocket!.send('41["chat/club/737009"]');
  }

  addBughouseChatMessage(
    chatContainer: HTMLDivElement,
    author: { id: string; username: string },
    message: ChatMessage
  ) {
    const isCurrentlyPlaying = this.bughouseCurrentlyPlaying.includes(
      this.bughouseChatMyId
    );

    if (
      isCurrentlyPlaying &&
      !this.bughouseCurrentlyPlaying.includes(author.id)
    ) {
      return;
    }

    const box = document.createElement("div");
    box.classList.add("bughouse-chat-message");

    const time = new Date(message.createdAt).toLocaleTimeString().slice(0, 5);
    const timeBox = document.createElement("span");
    timeBox.classList.add("bughouse-chat-message__author-time");
    timeBox.innerHTML = `${time} `;

    const authorBox = document.createElement("div");
    authorBox.classList.add("bughouse-chat-message__author");
    authorBox.innerHTML = timeBox.outerHTML + author.username + ":";

    const contentBox = document.createElement("div");
    contentBox.classList.add("bughouse-chat-message__content");
    contentBox.innerHTML = message.body.content;

    box.appendChild(authorBox);
    box.appendChild(contentBox);

    chatContainer.appendChild(box);

    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  sendBughouseChatMessage(event: Event) {
    if ((event as any).key !== "Enter") {
      return;
    }

    function generateIdWithTimestamp() {
      const timestamp = Date.now().toString();
      return "737009" + timestamp;
    }

    const requestId = generateIdWithTimestamp();

    fetch(
      `https://www.chess.com/service/chat/club/737009/messages?request_id=${requestId}`,
      {
        method: "POST",
        headers: {
          Accept: "application/json, text/json",
          "Content-Type": "application/json;charset=UTF-8",
        },
        body: JSON.stringify({ content: (event as any).target.value }),
      }
    );

    (event as any).target.value = "";
  }

  private handleChatAnimations(event: AnimationEvent) {
    if (event.animationName === "bughouseChatAppear") {
      const closeButton = document.querySelector(
        '.club-chat-header-new-action[aria-label="Close"]'
      ) as HTMLButtonElement;

      closeButton.click();
      return;
    }

    if (event.animationName === "mainAppear") {
      setTimeout(() => {
        this.loadExtensionChat();
      }, 2000);

      return;
    }
  }
}

export const bughouseChatService = new BughouseChatService();
//   if (!window.bughouseCurrentlyPlaying.includes(firstUser.id)) {
//     window.bughouseCurrentlyPlaying.push(firstUser.id);
//   }

//   if (!window.bughouseCurrentlyPlaying.includes(secondUser.id)) {
//     window.bughouseCurrentlyPlaying.push(secondUser.id);
//   }
