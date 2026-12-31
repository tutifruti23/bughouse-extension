import { helperService } from "../shared/helper.service";
import { settingsService } from "../shared/settings.service";

type RequestKind = "yes" | "no";

class PartnerRequestService {
  usePartnerRequests = true;
  usePieceMarksOnBoard = true;

  classes = ["bq", "wq", "bn", "wn", "bb", "wb", "br", "wr", "wp", "bp"];

  requestsBoxId = "partnerRequestsBox";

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

    if (this.usePartnerRequests) {
      this.createPartnerRequestsBox();
    }

    this.handleClearMarks();
  }

  handleClearMarks() {
    document
      .querySelectorAll(`#${this.requestsBoxId} .request-piece`)
      .forEach((requestPiece) => requestPiece.remove());

    const board = this.getBoard();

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

    const kind = piece.startsWith("no") ? "no" : "yes";
    const pieceType = piece.charAt(piece.length - 1);
    const row = document.querySelector(
      `#${this.requestsBoxId} .partner-requests__row--${kind}`
    );

    if (!row) {
      return;
    }

    const markClass = `mark-${kind}-${this.getMarkedColor(kind)}${pieceType}`;

    if (!row.querySelector(`.bugbutton-${pieceType}`)) {
      row.appendChild(this.createRequestPiece(kind, pieceType, markClass));
    }

    if (this.usePieceMarksOnBoard) {
      this.getBoard()?.classList.add(markClass);
    }
  }

  createPartnerRequestsBox() {
    if (document.getElementById(this.requestsBoxId)) {
      return;
    }

    const container = document.querySelector("#board-layout-pieces");

    if (!container) {
      return;
    }

    const box = document.createElement("div");
    box.id = this.requestsBoxId;
    box.append(
      this.createHeader(),
      this.createRow("yes", "Needs"),
      this.createRow("no", "Don't lose")
    );

    container.appendChild(box);
  }

  private createHeader() {
    const title = document.createElement("span");
    title.textContent = "Partner";

    const clearButton = document.createElement("button");
    clearButton.type = "button";
    clearButton.className = "partner-requests__clear";
    clearButton.textContent = "Clear";
    clearButton.title = "Clear partner requests";
    clearButton.addEventListener("click", () => this.handleClearMarks());

    const header = document.createElement("div");
    header.className = "partner-requests__header";
    header.append(title, clearButton);

    return header;
  }

  private createRow(kind: RequestKind, label: string) {
    const row = document.createElement("div");
    row.className = `partner-requests__row partner-requests__row--${kind}`;
    row.dataset.label = label;

    return row;
  }

  private createRequestPiece(
    kind: RequestKind,
    pieceType: string,
    markClass: string
  ) {
    const requestPiece = document.createElement("button");
    requestPiece.type = "button";
    requestPiece.className = `request-piece bugbutton bugbutton-${kind} bugbutton-${pieceType}`;
    requestPiece.title = "Remove";
    requestPiece.setAttribute(
      "aria-label",
      `Remove ${kind === "yes" ? "+" : "-"}${pieceType.toUpperCase()}`
    );
    requestPiece.addEventListener("click", () => {
      requestPiece.remove();
      this.getBoard()?.classList.remove(markClass);
    });

    return requestPiece;
  }

  private getMarkedColor(kind: RequestKind) {
    const isUserWhite = helperService.getUserColor() === "white";
    const isOwnPiece = kind === "no";

    return isUserWhite === isOwnPiece ? "w" : "b";
  }

  private getBoard() {
    return document.querySelector("#board-layout-chessboard");
  }
}

export const partnerRequestService = new PartnerRequestService();
