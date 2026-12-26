export enum ChromeStorage {
  sitKey = "sitKey",
  goKey = "goKey",
  clearMarksKey = "clearMarksKey",
  knightKey = "knightKey",
  bishopKey = "bishopKey",
  rookKey = "rookKey",
  queenKey = "queenKey",
  pawnKey = "pawnKey",
  hideButtons = "hideButtons",
  hideLeftButtons = "hideLeftButtons",
  hideOpponentInfo = "hideOpponentInfo",
  hidePartnerRequests = "hidePartnerRequests",
  hidePartnerMarksOnBoard = "hidePartnerMarksOnBoard",
  hideBughouseChat = "hideBughouseChat",
  boardTopMargin = "boardTopMargin",
}

export type ChromeStorageKeys = keyof typeof ChromeStorage;
