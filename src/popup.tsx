import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ChromeStorage, ChromeStorageKeys } from "./shared/storage.interface";
import { settingsService } from "./shared/settings.service";

const Popup = () => {
  const [sitKey, setSitKey] = useState("");
  const [goKey, setGoKey] = useState("");
  const [clearMarksKey, setClearMarksKey] = useState("");

  const [pawnKey, setPawnKey] = useState("");
  const [knightKey, setKnightKey] = useState("");
  const [bishopKey, setBishopKey] = useState("");
  const [rookKey, setRookKey] = useState("");
  const [queenKey, setQueenKey] = useState("");

  const [hideButtons, setHideButtons] = useState(false);
  const [hideLeftButtons, setHideLeftButtons] = useState(false);
  const [hidePartnerRequests, setHidePartnerRequests] = useState(false);
  const [hidePartnerMarksOnBoard, setHidePartnerRequestsOnBoard] =
    useState(false);
  const [hideBughouseChat, setHideBughouseChat] = useState(false);
  const [hideOpponentInfo, setHideOpponentInfo] = useState(false);

  const [boardTopMargin, setTopBoardMargin] = useState(0);

  const onSave = () => {
    settingsService.setFeaturesFlags({
      sitKey,
      goKey,
      clearMarksKey,
      knightKey,
      bishopKey,
      rookKey,
      queenKey,
      pawnKey,
      hideButtons,
      hideLeftButtons,
      hideOpponentInfo,
      hidePartnerRequests,
      hidePartnerMarksOnBoard,
      hideBughouseChat,
      boardTopMargin,
    });
    alert("Saved! Please reload page");
  };

  useEffect(() => {
    settingsService.getFeaturesFlags(
      [
        ChromeStorage.sitKey,
        ChromeStorage.goKey,
        ChromeStorage.clearMarksKey,
        ChromeStorage.pawnKey,
        ChromeStorage.knightKey,
        ChromeStorage.bishopKey,
        ChromeStorage.rookKey,
        ChromeStorage.queenKey,
        ChromeStorage.hidePartnerRequests,
        ChromeStorage.hidePartnerMarksOnBoard,
        ChromeStorage.hideButtons,
        ChromeStorage.hideBughouseChat,
        ChromeStorage.hideLeftButtons,
        ChromeStorage.hideOpponentInfo,
        ChromeStorage.boardTopMargin,
      ],
      function (result: { [key in ChromeStorageKeys]: any }) {
        setSitKey(result.sitKey || "1");
        setGoKey(result.goKey || "2");
        setClearMarksKey(result.clearMarksKey || "3");
        setPawnKey(result.pawnKey || "a");
        setKnightKey(result.knightKey || "s");
        setBishopKey(result.bishopKey || "d");
        setRookKey(result.rookKey || "f");
        setQueenKey(result.queenKey || "g");
        setHideButtons(result.hideButtons ?? false);
        setHideLeftButtons(result.hideLeftButtons ?? false);
        setHidePartnerRequests(result.hidePartnerRequests ?? false);
        setHidePartnerRequestsOnBoard(result.hidePartnerMarksOnBoard ?? true);
        setHideBughouseChat(result.hideBughouseChat ?? false);
        setHideOpponentInfo(result.hideOpponentInfo ?? false);
        setTopBoardMargin(result.boardTopMargin ?? 0);
      } as any
    );
  }, []);

  return (
    <>
      <h1>Settings</h1>
      <div className="form-row">
        <label htmlFor="sitInput">Sit:</label>
        <input
          value={sitKey}
          onChange={(e) => setSitKey(e.target.value)}
          type="text"
          id="sitInput"
          maxLength={1}
        />
      </div>
      <div className="form-row">
        <label htmlFor="goInput">Go:</label>
        <input
          value={goKey}
          onChange={(e) => setGoKey(e.target.value)}
          type="text"
          id="goInput"
          maxLength={1}
        />
      </div>
      <div className="form-row">
        <label htmlFor="clearMarksInput">Clear marks:</label>
        <input
          value={clearMarksKey}
          onChange={(e) => setClearMarksKey(e.target.value)}
          type="text"
          id="clearMarksInput"
          maxLength={1}
        />
      </div>
      <h2>DropKeys</h2>
      <div className="form-row">
        <label htmlFor="pawnInput">Pawn:</label>
        <input
          value={pawnKey}
          onChange={(e) => setPawnKey(e.target.value)}
          type="text"
          id="pawnInput"
          maxLength={1}
        />
      </div>
      <div className="form-row">
        <label htmlFor="knightInput">Knight:</label>
        <input
          value={knightKey}
          onChange={(e) => setKnightKey(e.target.value)}
          type="text"
          id="knightInput"
          maxLength={1}
        />
      </div>
      <div className="form-row">
        <label htmlFor="bishopInput">Bishop:</label>
        <input
          value={bishopKey}
          onChange={(e) => setBishopKey(e.target.value)}
          type="text"
          id="bishopInput"
          maxLength={1}
        />
      </div>
      <div className="form-row">
        <label>Rook:</label>
        <input
          value={rookKey}
          onChange={(e) => setRookKey(e.target.value)}
          type="text"
          id="rookInput"
          maxLength={1}
        />
      </div>
      <div className="form-row">
        <label htmlFor="queenInput">Queen:</label>
        <input
          value={queenKey}
          onChange={(e) => setQueenKey(e.target.value)}
          type="text"
          id="queenInput"
          maxLength={1}
        />
      </div>

      <div>
        <input
          checked={hideButtons}
          onChange={(e) => setHideButtons(e.target.checked)}
          type="checkbox"
          id="hideButtonsCheckbox"
        />
        <label htmlFor="hideButtonsCheckbox">Hide buttons</label>
      </div>
      <div>
        <input
          checked={hideLeftButtons}
          onChange={(e) => setHideLeftButtons(e.target.checked)}
          type="checkbox"
          id="hideLeftButtonsCheckbox"
        />
        <label htmlFor="hideLeftButtonsCheckbox">Hide left buttons</label>
      </div>
      <div>
        <input
          checked={hidePartnerRequests}
          onChange={(e) => setHidePartnerRequests(e.target.checked)}
          type="checkbox"
          id="hidePartnerRequestsCheckbox"
        />
        <label htmlFor="hidePartnerRequestsCheckbox">
          Hide partner requests
        </label>
      </div>
      <div>
        <input
          checked={hidePartnerMarksOnBoard}
          onChange={(e) => setHidePartnerRequestsOnBoard(e.target.checked)}
          type="checkbox"
          id="hidePartnerRequestsOnBoardCheckbox"
        />
        <label htmlFor="hidePartnerRequestsOnBoardCheckbox">
          Hide partner requests on board
        </label>
      </div>
      <div>
        <input
          checked={hideOpponentInfo}
          onChange={(e) => setHideOpponentInfo(e.target.checked)}
          type="checkbox"
          id="hideOpponentInfoCheckbox"
        />
        <label htmlFor="showOpponentInfoCheckbox">Hide opponents info</label>
      </div>
      <div>
        <input
          checked={hideBughouseChat}
          onChange={(e) => setHideBughouseChat(e.target.checked)}
          type="checkbox"
          id="hideBughouseChatCheckbox"
        />
        <label htmlFor="hideBughouseChatCheckbox">Hide bughouse chat</label>
      </div>

      <div>
        <label htmlFor="boardTopMargin">Board top margin:</label>
        <input
          value={boardTopMargin}
          onChange={(e) => setTopBoardMargin(parseInt(e.target.value))}
          type="number"
          id="boardTopMargin"
          min="0"
          max="1000"
        />
      </div>

      <button onClick={onSave}>Save</button>
    </>
  );
};

const root = createRoot(document.getElementById("root")!);

root.render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>
);
