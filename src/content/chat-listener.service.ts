import { audioService } from "../shared/audio.service";
import { partnerRequestService } from "./partner-requests.service";
import { partnerSuggestionService } from "./partner-suggestion.service";

class ChatListenerService {
  lastChatMessageId: string | null = null;

  init() {
    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => {
        if (event.animationName !== "chatMessageAppear") {
          return;
        }
        this.listenChat();
      },
      false
    );

    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => {
        if (event.animationName !== "soundOffAppearEvent") {
          return;
        }

        this.handleDisableSound();
      },
      false
    );
  }

  handleDisableSound() {
    const soundOffButton = document.querySelector(
      `.bughouse-emoticons-sound.sound-on`
    ) as HTMLButtonElement;

    if (!soundOffButton) {
      return;
    }

    soundOffButton.click();
  }

  listenChat() {
    const chatContainer = document.querySelector(
      ".resizable-chat-area-component"
    ) as HTMLDivElement;

    const chatMessages = Array.from(
      document.querySelectorAll(
        ".resizable-chat-area-component .chat-message-component"
      )
    ) as HTMLDivElement[];

    if (!chatMessages.length) {
      return;
    }

    const lastChatMessage = chatMessages.pop() as HTMLDivElement;

    const usernames = chatContainer.querySelectorAll(
      ".user-username-component"
    );
    const lastUsername = usernames[usernames.length - 1] as HTMLDivElement;
    const cleanedUsername = this.cleanupUsername(lastUsername);

    const messageId = lastChatMessage!.getAttribute("style");

    if (this.lastChatMessageId === messageId) {
      return;
    }

    this.lastChatMessageId = messageId;

    const chatMessageInfo = this.extractChatMessageInfo(lastChatMessage);

    this.handleChatMessage(chatMessageInfo!, cleanedUsername);
  }

  cleanupUsername(usernameElement: HTMLDivElement) {
    let innerHtml = usernameElement.innerHTML.trim();
    if (innerHtml.endsWith(":")) {
      innerHtml = innerHtml.slice(0, -1);
    }
    return innerHtml;
  }

  extractChatMessageInfo(chatMessageElement: HTMLDivElement) {
    const message = chatMessageElement.querySelector(
      ".chat-message-content"
    ) as HTMLDivElement;

    const innerHTML = message.innerHTML.trim();

    if (!innerHTML.includes("<")) {
      return innerHTML;
    }

    const elem = message.querySelector(".bughouse-emoticon");

    if (!elem) {
      return null;
    }

    return Array.from(elem.classList).find((cl) =>
      cl.startsWith("bughouse-emoticon-")
    );
  }

  handleChatMessage(message: string, username: string) {
    if (!message) {
      return;
    }

    const partnerUsername = document.querySelector(
      ".bughouse-player-bottom .user-username-component"
    );

    if (!partnerUsername || partnerUsername.innerHTML.trim() != username) {
      return;
    }

    if (message.startsWith("bughouse-emoticon-")) {
      const piece = message.replace(/^bughouse-emoticon-/, "");
      this.readBughouseIcon(piece);
      return;
    }

    if (message.startsWith("[") && message.endsWith("]")) {
      partnerSuggestionService.handleMessage(message);
      return;
    }

    if (message.toLowerCase() === "ok now") {
      partnerRequestService.handleClearMarks();
    }

    if (
      ![
        "sit",
        "go",
        "trades good",
        "maybe",
        "coming",
        "comming",
        "hard",
        "i sit",
        `don't trade`,
        "ok now",
        "mates him",
        "mates me",
        "yes",
        "no",
        "ok",
        "cake",
        "heavy",
        "no heavy",
        "diags",
        "no diags",
        "what u need",
        "flag him",
        "watch time",
        "fast",
        "maybe",
        "no no no",
      ].includes(message.toLowerCase())
    ) {
      audioService.beep();

      return;
    }

    audioService.play(message as any);
  }

  readBughouseIcon(icon: string) {
    switch (icon) {
      case "st":
        audioService.play("sit");
        break;
      case "ns":
        audioService.play("go");
        break;
      case "tp":
        audioService.play("trades good");
        break;
      case "nt":
        audioService.play("don't trade");
        break;
      case "no-bq":
        audioService.play("no queen");
        partnerRequestService.handlePieceMark(icon);
        break;
      case "bq":
        audioService.play("queen");
        partnerRequestService.handlePieceMark(icon);
        break;
      case "no-br":
        audioService.play("no rook");
        partnerRequestService.handlePieceMark(icon);
        break;
      case "br":
        audioService.play("rook");
        partnerRequestService.handlePieceMark(icon);
        break;
      case "no-bb":
        audioService.play("no bishop");
        partnerRequestService.handlePieceMark(icon);
        break;
      case "bb":
        audioService.play("bishop");
        partnerRequestService.handlePieceMark(icon);
        break;
      case "no-bn":
        audioService.play("no knight");
        partnerRequestService.handlePieceMark(icon);
        break;
      case "bn":
        audioService.play("knight");
        partnerRequestService.handlePieceMark(icon);
        break;
      case "no-bp":
        audioService.play("no pawn");
        partnerRequestService.handlePieceMark(icon);
        break;
      case "bp":
        audioService.play("pawn");
        partnerRequestService.handlePieceMark(icon);
        break;
    }
  }
}

export const chatListenerService = new ChatListenerService();
