import { getSquareAt, isPointInside } from "../shared/partner-suggestion";
import { chatService } from "./chat.service";
import { partnerNotationService } from "./partner-notation.service";
import { partnerPromotionService } from "./partner-promotion.service";

const COMPONENT_SELECTOR = ".bughouse-chessboard-component";
const BOARD_SELECTOR = "#bughouse-chessboard .board";
const DRAGGED_CLASS = "partner-piece-dragged";
const RETURN_DURATION = 200;

interface PieceDrag {
  board: Element;
  piece: HTMLElement;
  ghost: HTMLElement;
  from: string | null;
  pointerId: number;
}

class PartnerBoardDragService {
  private drag: PieceDrag | null = null;

  init() {
    document.addEventListener("pointerdown", (e) => this.start(e), true);
    document.addEventListener("pointermove", (e) => this.move(e), true);
    document.addEventListener("pointerup", (e) => this.finish(e), true);
    document.addEventListener("pointercancel", () => this.release(), true);
  }

  private start(event: PointerEvent) {
    if (event.button !== 0 || !(event.target instanceof Element)) {
      return;
    }

    const component = event.target.closest(COMPONENT_SELECTOR);
    const board = component?.querySelector(BOARD_SELECTOR);

    if (!component || !board) {
      return;
    }

    const piece = Array.from(
      component.querySelectorAll<HTMLElement>(".piece, .hand-piece")
    ).find((element) =>
      isPointInside(
        element.getBoundingClientRect(),
        event.clientX,
        event.clientY
      )
    );

    if (!piece) {
      return;
    }

    this.release();

    const isHandPiece = piece.classList.contains("hand-piece");
    const ghost = this.createGhost(board, piece);
    this.drag = {
      board,
      piece,
      ghost,
      from: isHandPiece ? null : this.getSquare(board, event),
      pointerId: event.pointerId,
    };
    piece.classList.add(DRAGGED_CLASS);
    this.moveGhost(ghost, event.clientX, event.clientY);
  }

  private move(event: PointerEvent) {
    if (this.drag?.pointerId !== event.pointerId) {
      return;
    }

    if (event.buttons === 0) {
      this.release();

      return;
    }

    this.moveGhost(this.drag.ghost, event.clientX, event.clientY);
  }

  private finish(event: PointerEvent) {
    if (this.drag?.pointerId !== event.pointerId) {
      return;
    }

    const { board, piece, from } = this.drag;
    const to = this.getSquare(board, event);
    this.release();

    if (!to || to === from) {
      return;
    }

    const origin = from ?? this.getHandPieceOrigin(piece);

    if (!origin) {
      return;
    }

    if (from && this.isPromotion(piece, to)) {
      partnerPromotionService.open(board, to, (pieceType) => {
        if (pieceType) {
          this.sendMove(`${from}${to}${pieceType}`);
        }
      });

      return;
    }

    this.sendMove(`${origin}${to}`);
  }

  private sendMove(move: string) {
    const message = JSON.stringify([move]);
    partnerNotationService.translateSent(message);
    chatService.sendChatMessage(message);
  }

  private isPromotion(piece: Element, to: string) {
    return (
      (piece.classList.contains("wp") && to.endsWith("8")) ||
      (piece.classList.contains("bp") && to.endsWith("1"))
    );
  }

  private release() {
    if (!this.drag) {
      return;
    }

    const { ghost, piece } = this.drag;
    this.drag = null;

    const { left, top, width, height } = piece.getBoundingClientRect();
    const start = ghost.style.transform;
    this.moveGhost(ghost, left + width / 2, top + height / 2);

    ghost.animate(
      [{ transform: start }, { transform: ghost.style.transform }],
      { duration: RETURN_DURATION, easing: "ease-out" }
    );
    window.setTimeout(() => {
      ghost.remove();

      if (this.drag?.piece !== piece) {
        piece.classList.remove(DRAGGED_CLASS);
      }
    }, RETURN_DURATION);
  }

  private createGhost(board: Element, piece: Element) {
    const size = board.getBoundingClientRect().width / 8;
    const ghost = document.createElement("div");
    ghost.className = "partner-piece-ghost";
    ghost.style.width = `${size}px`;
    ghost.style.height = `${size}px`;
    ghost.style.backgroundImage = getComputedStyle(piece).backgroundImage;
    document.body.appendChild(ghost);

    return ghost;
  }

  private moveGhost(ghost: HTMLElement, x: number, y: number) {
    ghost.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  }

  private getHandPieceOrigin(piece: HTMLElement) {
    const pieceType = piece.dataset.handPiece?.charAt(1).toUpperCase();

    return pieceType && `${pieceType}@`;
  }

  private getSquare(board: Element, event: PointerEvent) {
    return getSquareAt(
      board.getBoundingClientRect(),
      this.isFlipped(board),
      event.clientX,
      event.clientY
    );
  }

  private isFlipped(board: Element) {
    return board.classList.contains("flipped");
  }
}

export const partnerBoardDragService = new PartnerBoardDragService();
