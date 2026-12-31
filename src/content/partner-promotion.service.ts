import { getSquareCenter } from "../shared/partner-suggestion";

const BOX_ID = "partnerPromotionBox";

const PROMOTION_PIECES = [
  { type: "q", label: "Queen" },
  { type: "n", label: "Knight" },
];

class PartnerPromotionService {
  private onSelect: ((pieceType: string | null) => void) | null = null;

  init() {
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (event.target instanceof Element && this.contains(event.target)) {
          return;
        }

        this.close(null);
      },
      true
    );
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        this.close(null);
      }
    });
    document.addEventListener("bugGameStarted", () => this.close(null));
  }

  open(
    board: Element,
    square: string,
    onSelect: (pieceType: string | null) => void
  ) {
    this.close(null);
    this.onSelect = onSelect;

    const area = board.getBoundingClientRect();
    const squareSize = area.width / 8;
    const { x, y } = getSquareCenter(
      square,
      board.classList.contains("flipped")
    );
    const isTopRow = y < 4;

    const box = document.createElement("div");
    box.id = BOX_ID;
    box.style.width = `${squareSize}px`;
    box.style.height = `${squareSize * 2}px`;
    box.style.left = `${area.left + (x - 0.5) * squareSize}px`;
    box.style.top = `${area.top + (isTopRow ? 0 : 6) * squareSize}px`;
    box.style.flexDirection = isTopRow ? "column" : "column-reverse";
    box.append(
      ...PROMOTION_PIECES.map(({ type, label }) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `bugbutton bugbutton-${type}`;
        button.title = label;
        button.setAttribute("aria-label", label);
        button.addEventListener("click", () => this.close(type));

        return button;
      })
    );

    document.body.appendChild(box);
  }

  private contains(element: Element) {
    return Boolean(element.closest(`#${BOX_ID}`));
  }

  private close(pieceType: string | null) {
    const onSelect = this.onSelect;
    this.onSelect = null;
    document.getElementById(BOX_ID)?.remove();
    onSelect?.(pieceType);
  }
}

export const partnerPromotionService = new PartnerPromotionService();
