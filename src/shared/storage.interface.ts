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
  hideOpponentInfo = "hideOpponentInfo",
  hidePartnerRequests = "hidePartnerRequests",
  hidePartnerMarksOnBoard = "hidePartnerMarksOnBoard",
  hidePartnerSuggestions = "hidePartnerSuggestions",
  hideBughouseChat = "hideBughouseChat",
  boardTopMargin = "boardTopMargin",
  buttonsLayout = "buttonsLayout",
  hiddenPhrases = "hiddenPhrases",
  extraPhrases = "extraPhrases",
  seenChangelog = "seenChangelog",
}

export enum ButtonsLayout {
  compact = "compact",
  large = "large",
}

export type ChromeStorageKeys = keyof typeof ChromeStorage;
