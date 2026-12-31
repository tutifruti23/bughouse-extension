import { audioService } from "../shared/audio.service";
import { bughouseChatParticipantsService } from "./bughouse-chat-participants.service";
import { GameInfo } from "./game-info.interface";

const CHAT_WIDTH_KEY = "bughouse-chat-width";
const CHAT_LOAD_DELAY = 2000;

interface ChatMessage {
  authorId: string;
  body: { content: string };
  createdAt: string;
}

class BughouseChatService {
  private ChatId = "bughouseChat";
  private bughouseChatMyId = "";
  private showBughouseChat = false;
  private isChatRequested = false;
  private bughouseCurrentlyPlaying: string[] = [];

  private chatSocket?: WebSocket;

  init() {
    document.addEventListener(
      "loadBughouseChat",
      () => {
        this.showBughouseChat = true;
        this.loadRequestedChat();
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
    setTimeout(() => this.loadRequestedChat(), CHAT_LOAD_DELAY);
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

  private loadRequestedChat() {
    if (!this.isChatRequested) {
      return;
    }

    this.loadExtensionChat();
  }

  loadExtensionChat() {
    this.isChatRequested = true;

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

    const chatTab = this.createChatTab("Chat", "bughouse-chat__chat");
    chatTab.classList.add("active");

    const onlineTab = this.createChatTab("Online", "bughouse-chat__online");

    chatTab.addEventListener("click", () => {
      this.toggleOnlineTab(chatTab, onlineTab, false);
      this.scrollChatToBottom();
    });

    onlineTab.addEventListener("click", () => {
      this.toggleOnlineTab(chatTab, onlineTab, true);
      bughouseChatParticipantsService.updateParticipants();
    });

    box.append(chatTab, onlineTab);

    return box;
  }

  private createChatTab(label: string, className: string) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.classList.add("bughouse-chat__tab", className);
    tab.textContent = label;

    return tab;
  }

  private toggleOnlineTab(
    chatTab: HTMLElement,
    onlineTab: HTMLElement,
    isOnlineActive: boolean
  ) {
    chatTab.classList.toggle("active", !isOnlineActive);
    onlineTab.classList.toggle("active", isOnlineActive);
    document
      .getElementById(this.ChatId)
      ?.classList.toggle("bughouse-chat--online", isOnlineActive);
  }

  private scrollChatToBottom() {
    const chatContainer = document.getElementById("bughouseChatContainer");

    if (!chatContainer) {
      return;
    }

    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  hideExtensionChat() {
    this.isChatRequested = false;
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

    const nameBox = document.createElement("span");
    nameBox.classList.add("bughouse-chat-message__author-name");
    nameBox.textContent = author.username;

    const createdAt = new Date(message.createdAt);
    const timeBox = document.createElement("span");
    timeBox.classList.add("bughouse-chat-message__author-time");
    timeBox.textContent = createdAt.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    timeBox.title = createdAt.toLocaleString([], {
      dateStyle: "full",
      timeStyle: "short",
    });

    const authorBox = document.createElement("div");
    authorBox.classList.add("bughouse-chat-message__author");
    authorBox.append(nameBox, timeBox);

    const contentBox = document.createElement("div");
    contentBox.classList.add("bughouse-chat-message__content");
    contentBox.innerHTML = message.body.content;

    box.appendChild(authorBox);
    box.appendChild(contentBox);

    chatContainer.appendChild(box);

    this.scrollChatToBottom();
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
      }, CHAT_LOAD_DELAY);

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
