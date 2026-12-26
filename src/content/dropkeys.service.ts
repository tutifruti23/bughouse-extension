import { helperService } from "../shared/helper.service";
import { settingsService } from "../shared/settings.service";

class DropKeysService {
  keys = {
    p: "a",
    n: "s",
    b: "d",
    r: "f",
    q: "g",
  };

  clientX = 0;
  clientY = 0;
  currentlySelectedPieceType: null | string = null;

  init() {
    settingsService.getFeaturesFlags(
      ["pawnKey", "knightKey", "bishopKey", "rookKey", "queenKey"],
      (result) => {
        this.keys.p = result.pawnKey ?? this.keys.p;
        this.keys.n = result.knightKey ?? this.keys.n;
        this.keys.b = result.bishopKey ?? this.keys.b;
        this.keys.r = result.rookKey ?? this.keys.r;
        this.keys.q = result.queenKey ?? this.keys.q;

        document.body.addEventListener("keydown", (event) => {
          const isFocusedOnInput =
            document.activeElement instanceof HTMLInputElement;
          const keyValues = Object.keys(this.keys).map((k) => {
            return (this.keys as any)[k];
          });

          if (!isFocusedOnInput && keyValues.includes(event.key)) {
            const piece = Object.keys(this.keys).find(
              (key) => (this.keys as any)[key] === event.key
            );
            this.selectPieceByType(piece!);

            setTimeout(() => {
              // Retrieve the element at the mouse coordinates
              const board = document.querySelector(
                ".board-layout-chessboard .board"
              );
              this.dispatchPointerEvent(board!, "pointerup");
            }, 10);
          }
        });

        window.addEventListener("mousemove", (event) => {
          this.clientX = event.clientX;
          this.clientY = event.clientY;
        });
      }
    );
  }

  /**
   * Selects a piece by its element and highlights it in the chess.com interface.
   * @param {HTMLElement} piece
   */
  clickPieceElement(piece: Element) {
    piece.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
  }

  deselect() {
    this.currentlySelectedPieceType = null;
    document.body.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true })
    );
  }

  async selectPieceByType(type: string) {
    if (this.currentlySelectedPieceType == type) {
      this.deselect();
      return;
    }
    const colorLetter = helperService.getUserColor() == "white" ? "w" : "b";
    const pieceClass = colorLetter + type;
    const element = document.querySelector(`div.hand-piece.${pieceClass}`);
    if (element == null) {
      return; // That piece doesn't show up because it's not in hand
    }
    if (this.currentlySelectedPieceType != null) {
      this.deselect();
    }
    this.clickPieceElement(element);
    this.currentlySelectedPieceType = type;
  }

  dispatchPointerEvent(element: Element, name: string) {
    element.dispatchEvent(
      new PointerEvent(name, {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: this.clientX,
        clientY: this.clientY,
      })
    );
  }
}

export const dropKeysService = new DropKeysService();
