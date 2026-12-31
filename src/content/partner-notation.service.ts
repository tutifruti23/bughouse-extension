import {
  getSquareFromClass,
  parseLastSuggestion,
} from "../shared/partner-suggestion";
import { BoardPieces, toSan } from "../shared/san";

const OWN_BOARD_SELECTOR = ".board-layout-chessboard .board";
const PARTNER_BOARD_SELECTOR = "#bughouse-chessboard .board";

class PartnerNotationService {
  private sanByMessage = new Map<string, string>();

  init() {
    document.addEventListener("animationstart", (event: AnimationEvent) => {
      if (
        event.animationName === "chatMessageAppear" &&
        event.target instanceof Element
      ) {
        this.translateChatMessage(event.target);
      }
    });
  }

  translateReceived(message: string) {
    return this.translate(message, OWN_BOARD_SELECTOR);
  }

  translateSent(message: string) {
    return this.translate(message, PARTNER_BOARD_SELECTOR);
  }

  private translate(message: string, boardSelector: string) {
    const suggestion = parseLastSuggestion(message);
    const board = document.querySelector(boardSelector);

    if (!suggestion || !board) {
      return null;
    }

    const dropColor = board.classList.contains("flipped") ? "b" : "w";
    const san = toSan(this.readPieces(board), suggestion, dropColor);
    this.sanByMessage.set(message, san);

    return san;
  }

  private readPieces(board: Element): BoardPieces {
    return new Map(
      Array.from(board.querySelectorAll(".piece"))
        .map((piece): [string | null, string | undefined] => [
          getSquareFromClass(piece.className),
          Array.from(piece.classList).find((className) =>
            /^[wb][pnbrqk]$/.test(className)
          ),
        ])
        .filter((entry): entry is [string, string] => entry.every(Boolean))
    );
  }

  private translateChatMessage(messageElement: Element) {
    const content = messageElement.querySelector(".chat-message-content");
    const text = Array.from(content?.childNodes ?? []).find(
      (node) =>
        node.nodeType === Node.TEXT_NODE &&
        this.sanByMessage.has(node.nodeValue?.trim() ?? "")
    );

    if (text) {
      text.nodeValue =
        this.sanByMessage.get(text.nodeValue?.trim() ?? "") ?? null;
    }
  }
}

export const partnerNotationService = new PartnerNotationService();
