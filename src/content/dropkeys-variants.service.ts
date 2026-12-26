import { helperService } from "../shared/helper.service";
import { settingsService } from "../shared/settings.service";

class DropKeysVariantsService {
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
    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => {
        if (event.animationName !== "variantsBoardAppear") {
          return;
        }
        this.initDropkeys();
      },
      false
    );
  }

  initDropkeys() {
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
            event.preventDefault();

            const piece = Object.keys(this.keys).find(
              (key) => (this.keys as any)[key] === event.key
            );
            this.selectPieceByType(piece!);

            setTimeout(() => {
              // Retrieve the element at the mouse coordinates
              const board = document.querySelector(
                ".container-four-board-container .TheBoard-squares"
              );

              this.dispatchPointerEvent(board!, "mouseup");
            }, 20);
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
  clickPieceElement(piece: HTMLElement) {
    piece.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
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
    const colorLetter = this.getUserColor() == "white" ? "5" : "6";
    const pieceClass = colorLetter + type;

    console.log("pieceClass", pieceClass);
    const possibleElements = Array.from(
      document.querySelectorAll(
        `.TheBoard-pieces .piece[data-piece="${type.toUpperCase()}"][data-color="${colorLetter}"]`
      )
    ) as HTMLElement[];

    const element = possibleElements.find((el) => {
      const style = window.getComputedStyle(el);
      const transform = style.transform;

      // Check for negative x translate or scale transform
      if (transform && transform !== "none") {
        console.log("transform", transform);

        // Parse matrix(scaleX, skewY, skewX, scaleY, translateX, translateY)
        const matrixMatch = transform.match(
          /matrix\(([^,]+),\s*([^,]+),\s*([^,]+),\s*([^,]+),\s*([^,]+),\s*([^)]+)\)/
        );

        if (matrixMatch) {
          const scaleX = parseFloat(matrixMatch[1]);
          const scaleY = parseFloat(matrixMatch[4]);
          const translateX = parseFloat(matrixMatch[5]);

          // Check for negative x translate or scale transform (scale != 1)
          return translateX < 0 || scaleX !== 1 || scaleY !== 1;
        }
      }

      return false;
    });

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

  getUserColor() {
    const isWhite = document
      .querySelector(".TheBoard-playerboxes .playerbox-component")
      ?.classList.contains("playerbox-bottom");
    return isWhite ? "white" : "black";
  }
}

export const dropKeysVariantsService = new DropKeysVariantsService();
