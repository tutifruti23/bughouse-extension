import { helperService } from "../shared/helper.service";
import { settingsService } from "../shared/settings.service";

class PartnerRequestService {
  usePartnerRequests = true;
  usePieceMarksOnBoard = true;

  classes = ["bq", "wq", "bn", "wn", "bb", "wb", "br", "wr", "wp", "bp"];
  listenedPieces = [];

  requestPiecesBoxId = "requestPiecesBox";

  flagsLoaded = false;
  gameStarted = false;

  init() {
    document.addEventListener(
      "bugGameStarted",
      () => {
        this.gameStarted = true;

        this.markPiecesOnStart();
      },
      false
    );

    settingsService.getFeaturesFlags(
      ["hidePartnerRequests", "hidePartnerMarksOnBoard"],
      (result) => {
        this.usePartnerRequests = !result.hidePartnerRequests;
        this.usePieceMarksOnBoard = !result.hidePartnerMarksOnBoard;
        this.flagsLoaded = true;

        this.markPiecesOnStart();
      }
    );
  }

  markPiecesOnStart() {
    if (!this.flagsLoaded || !this.gameStarted) {
      return;
    }

    this.createPartnerRequestsBox();
    this.handleClearMarks();
  }

  handleClearMarks() {
    const requestPiecesBox = document.getElementById(this.requestPiecesBoxId);

    if (requestPiecesBox) {
      requestPiecesBox.innerHTML = "";
    }

    if (!this.usePieceMarksOnBoard) {
      return;
    }

    const board = document.querySelector("#board-layout-chessboard");

    if (!board) {
      return;
    }

    this.classes.forEach((c) => {
      board.classList.remove(`mark-yes-${c}`);
      board.classList.remove(`mark-no-${c}`);
    });
  }

  handlePieceMark(piece: string) {
    if (!this.usePartnerRequests) {
      return;
    }

    const requestPiecesBox = document.getElementById(this.requestPiecesBoxId);

    if (!requestPiecesBox) {
      return;
    }

    const newElemClass = `bugbutton-${
      piece.startsWith("no") ? "no" : "yes"
    }-${piece.charAt(piece.length - 1)}`;

    if (!requestPiecesBox.querySelector(`.${newElemClass}`)) {
      const requestPiece = document.createElement("div");
      requestPiece.classList.add(newElemClass);
      requestPiece.classList.add("bugbutton");
      requestPiece.classList.add("request-piece");

      requestPiecesBox.appendChild(requestPiece);
    }

    if (!this.usePieceMarksOnBoard) {
      return;
    }

    const board = document.querySelector("#board-layout-chessboard");

    if (!board) {
      return;
    }

    const actualColor = piece.startsWith("no")
      ? helperService.getUserColor() == "white"
        ? "w"
        : "b"
      : helperService.getUserColor() == "white"
      ? "b"
      : "w";

    board.classList.add(
      `mark-${
        piece.startsWith("no") ? "no" : "yes"
      }-${actualColor}${piece.charAt(piece.length - 1)}`
    );
  }

  createPartnerRequestsBox() {
    const partnerRequestBox = document.getElementById("partnerRequestsBox");

    if (partnerRequestBox) {
      return;
    }

    const container = document.querySelector("#board-layout-pieces");

    if (!container) {
      return;
    }

    const box = document.createElement("div");
    box.setAttribute("id", "partnerRequestsBox");

    const info = document.createElement("div");
    info.innerHTML = "Partner requests:";
    box.appendChild(info);

    const requestPiecesBox = document.createElement("div");
    requestPiecesBox.setAttribute("id", this.requestPiecesBoxId);

    box.appendChild(requestPiecesBox);

    container.appendChild(box);
  }
}

export const partnerRequestService = new PartnerRequestService();
