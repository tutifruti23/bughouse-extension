import { helperService } from "../shared/helper.service";
import { chatService } from "./chat.service";

class PartnerArrowsService {
  init() {
    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => {
        this.createArrowsInfo(event);
      },
      false
    );
    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => {
        this.handlePartnerMarks(event);
      },
      false
    );
  }

  handlePartnerMarks(event: AnimationEvent) {
    if (event.animationName == "arrowAppearEvent") {
      const arrows = Array.from(
        document.querySelectorAll("#bughouse-chessboard .arrows .arrow")
      ).map((arrow) => arrow.getAttribute("data-arrow"));

      chatService.sendChatMessage(JSON.stringify(arrows));
    }

    if (event.animationName == "squareMarkAppearEvent") {
      const squares = Array.from(
        document.querySelectorAll("#bughouse-chessboard .highlight")
      )
        .filter((square) => {
          const opacity = window
            .getComputedStyle(square)
            .getPropertyValue("opacity");

          return parseFloat(opacity) > 0.5;
        })
        .map((arrow) => {
          const className = Array.from(arrow.classList).find((c) =>
            c.startsWith("square")
          );

          const fieldNumber = className!.split("-")[1];
          const letter = String.fromCharCode(parseInt(fieldNumber[0]) + 96);
          return `${letter}${fieldNumber[1]}`;
        });

      if (!squares.length) {
        return;
      }

      chatService.sendChatMessage(JSON.stringify(squares));
    }
  }

  async handleBughouseCommand(message: string) {
    const data = JSON.parse(message);

    if (Array.from(data).find((elem: any) => elem.length > 2)) {
      this.handleDisplayArrow(data);
    } else {
      this.handleDisplaySquare(data);
    }
  }

  async handleDisplaySquare(data: any) {
    const chessboard = document.querySelector(
      ".board-layout-chessboard .board"
    ) as HTMLDivElement;

    const isReversed = this.isBoardReversed();

    for (const elem of data) {
      const rankNumber = elem.charCodeAt(0) - 96;

      if (chessboard.querySelector(`.square-${rankNumber}${elem[1]}`)) {
        continue;
      }

      await this.displayArrow(chessboard, `${elem}${elem}`, isReversed);
    }
  }

  async handleDisplayArrow(data: any) {
    const chessboard = document.querySelector(
      ".board-layout-chessboard .board .arrows"
    ) as HTMLDivElement;

    const isReversed = this.isBoardReversed();

    for (const elem of data) {
      if (chessboard.querySelector(`[data-arrow=${elem}]`)) {
        continue;
      }

      await this.displayArrow(chessboard, elem, isReversed);
    }
  }

  async displayArrow(
    chessboard: HTMLDivElement,
    elem: any,
    isReversed: boolean
  ) {
    const coordinates = this.calculateArrowPosition(
      chessboard,
      elem,
      isReversed
    );

    this.dispatchContextPointerEvent(
      chessboard,
      "pointerdown",
      coordinates.startX,
      coordinates.startY
    );
    await helperService.waitTick(10);
    this.dispatchContextPointerEvent(
      chessboard,
      "pointerup",
      coordinates.endX,
      coordinates.endY
    );
    await helperService.waitTick(10);
  }

  calculateArrowPosition(
    chessboard: HTMLDivElement,
    arrowData: any,
    isReversed: boolean
  ) {
    const chessboardRect = chessboard.getBoundingClientRect();
    const fileToIndex = (file: string) =>
      file.charCodeAt(0) - "a".charCodeAt(0);
    const rankToIndex = (rank: string) => 8 - parseInt(rank, 10);

    const startSquareId = arrowData.slice(0, 2);
    const endSquareId = arrowData.slice(2, 4);

    const startFile = fileToIndex(startSquareId[0]);
    const startRank = rankToIndex(startSquareId[1]);

    const endFile = fileToIndex(endSquareId[0]);
    const endRank = rankToIndex(endSquareId[1]);

    const squareSize = chessboard.clientWidth / 8;

    const startX =
      chessboardRect.left +
      (isReversed ? 7 - startFile : startFile) * squareSize +
      squareSize / 2;
    const startY =
      chessboardRect.top +
      (isReversed ? 7 - startRank : startRank) * squareSize +
      squareSize / 2;

    const endX =
      chessboardRect.left +
      (isReversed ? 7 - endFile : endFile) * squareSize +
      squareSize / 2;
    const endY =
      chessboardRect.top +
      (isReversed ? 7 - endRank : endRank) * squareSize +
      squareSize / 2;

    return { startX, startY, endX, endY };
  }

  dispatchContextPointerEvent(
    element: Element,
    name: string,
    clientX: number,
    clientY: number
  ) {
    element.dispatchEvent(
      new PointerEvent(name, {
        bubbles: true,
        cancelable: true,
        clientX: clientX,
        clientY: clientY,
        button: 2, // 0: left, 1: middle, 2: right
        isPrimary: false,
      })
    );
  }

  isBoardReversed() {
    return document
      .querySelector(".chess-board,.board")!
      .classList.contains("flipped");
  }

  createArrowsInfo(event: AnimationEvent) {
    if (event?.animationName !== "partnerBoardAppear") {
      return;
    }

    const container = document.querySelector(".bughouse-chessboard-component");

    if (!container) {
      return;
    }

    const alreadyExists = document.querySelector(".arrows-handler-info");

    if (alreadyExists) {
      return;
    }

    const box = document.createElement("div");
    box.classList.add("arrows-handler-info");

    box.innerHTML = "Draw to send info to your partner!";

    container.appendChild(box);
  }
}

export const partnerArrowsService = new PartnerArrowsService();
