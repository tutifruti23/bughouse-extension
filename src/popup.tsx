import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  EXTRA_PHRASE_BUTTONS,
  PHRASE_BUTTONS,
  PhraseButton,
} from "./shared/phrase-buttons";
import { ButtonsLayout, ChromeStorage } from "./shared/storage.interface";
import { settingsService } from "./shared/settings.service";

const DEFAULT_SETTINGS = {
  sitKey: "1",
  goKey: "2",
  clearMarksKey: "3",
  pawnKey: "a",
  knightKey: "s",
  bishopKey: "d",
  rookKey: "f",
  queenKey: "g",
  hideButtons: false,
  hidePartnerRequests: false,
  hidePartnerMarksOnBoard: false,
  hidePartnerSuggestions: false,
  hideOpponentInfo: false,
  hideBughouseChat: false,
  boardTopMargin: 0,
  buttonsLayout: ButtonsLayout.compact,
  hiddenPhrases: [] as string[],
  extraPhrases: [] as string[],
};

type Settings = typeof DEFAULT_SETTINGS;

const ACTION_KEYS = [
  { setting: "sitKey", label: "Sit" },
  { setting: "goKey", label: "Go" },
  { setting: "clearMarksKey", label: "Clear partner requests" },
] as const;

const DROP_KEYS = [
  { setting: "pawnKey", label: "Pawn", piece: "p" },
  { setting: "knightKey", label: "Knight", piece: "n" },
  { setting: "bishopKey", label: "Bishop", piece: "b" },
  { setting: "rookKey", label: "Rook", piece: "r" },
  { setting: "queenKey", label: "Queen", piece: "q" },
] as const;

const VISIBILITY_TOGGLES = [
  { setting: "hideButtons", label: "Buttons below board" },
  { setting: "hidePartnerRequests", label: "Partner requests" },
  { setting: "hidePartnerMarksOnBoard", label: "Partner requests on board" },
  { setting: "hidePartnerSuggestions", label: "Partner suggestions" },
  { setting: "hideOpponentInfo", label: "Opponents info" },
  { setting: "hideBughouseChat", label: "Bughouse chat" },
] as const;

const LAYOUT_OPTIONS = [
  { value: ButtonsLayout.compact, label: "Compact" },
  { value: ButtonsLayout.large, label: "Large" },
];

const Popup = () => {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    settingsService.getFeaturesFlags(
      Object.values(ChromeStorage),
      (storedSettings) => {
        const definedSettings = Object.fromEntries(
          Object.entries(storedSettings).filter(
            ([, value]) => value !== "" && value !== null
          )
        );

        setSettings({
          ...DEFAULT_SETTINGS,
          hidePartnerSuggestions: storedSettings.hidePartnerRequests ?? false,
          ...definedSettings,
        });
      }
    );
  }, []);

  const updateSettings = (changes: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...changes }));
    setIsSaved(false);
  };

  const togglePhrase = (
    setting: "hiddenPhrases" | "extraPhrases",
    action: string
  ) => {
    const phrases = settings[setting];

    updateSettings({
      [setting]: phrases.includes(action)
        ? phrases.filter((phrase) => phrase !== action)
        : [...phrases, action],
    });
  };

  const renderPhrase = (
    { action, label }: PhraseButton,
    setting: "hiddenPhrases" | "extraPhrases"
  ) => (
    <label key={action}>
      <input
        type="checkbox"
        checked={
          settings[setting].includes(action) === (setting === "extraPhrases")
        }
        onChange={() => togglePhrase(setting, action)}
      />
      <span>{label ?? action}</span>
    </label>
  );

  const onSave = (event: React.FormEvent) => {
    event.preventDefault();
    settingsService.setFeaturesFlags(settings);
    setIsSaved(true);
  };

  const renderKeyInput = (
    setting:
      | (typeof ACTION_KEYS)[number]["setting"]
      | (typeof DROP_KEYS)[number]["setting"]
  ) => (
    <input
      className="key-input"
      id={setting}
      type="text"
      maxLength={1}
      autoComplete="off"
      value={settings[setting]}
      onFocus={(event) => event.target.select()}
      onChange={(event) => updateSettings({ [setting]: event.target.value })}
    />
  );

  return (
    <form onSubmit={onSave}>
      <section>
        <h2>Button layout</h2>
        <div className="segmented" role="radiogroup" aria-label="Button layout">
          {LAYOUT_OPTIONS.map(({ value, label }) => (
            <label key={value}>
              <input
                type="radio"
                name="buttonsLayout"
                checked={settings.buttonsLayout === value}
                onChange={() => updateSettings({ buttonsLayout: value })}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>

      <section>
        <h2>Message buttons</h2>
        <div className="phrases">
          {PHRASE_BUTTONS.map((phrase) =>
            renderPhrase(phrase, "hiddenPhrases")
          )}
          {EXTRA_PHRASE_BUTTONS.map((phrase) =>
            renderPhrase(phrase, "extraPhrases")
          )}
        </div>
      </section>

      <div className="columns">
        <section>
          <h2>Show</h2>
          {VISIBILITY_TOGGLES.map(({ setting, label }) => (
            <label className="row" key={setting}>
              {label}
              <input
                className="switch"
                type="checkbox"
                role="switch"
                checked={!settings[setting]}
                onChange={(event) =>
                  updateSettings({ [setting]: !event.target.checked })
                }
              />
            </label>
          ))}
          <label className="row">
            Board top margin (px)
            <input
              className="number-input"
              type="number"
              min="0"
              max="1000"
              value={settings.boardTopMargin}
              onChange={(event) =>
                updateSettings({ boardTopMargin: Number(event.target.value) })
              }
            />
          </label>
        </section>

        <section>
          <h2>Keys</h2>
          {ACTION_KEYS.map(({ setting, label }) => (
            <label className="row" key={setting}>
              {label}
              {renderKeyInput(setting)}
            </label>
          ))}
          <div className="drop-keys">
            {DROP_KEYS.map(({ setting, label, piece }) => (
              <label key={setting} title={`Drop ${label.toLowerCase()}`}>
                <span
                  className={`drop-key-piece bugbutton bugbutton-${piece}`}
                  role="img"
                  aria-label={`Drop ${label.toLowerCase()}`}
                />
                {renderKeyInput(setting)}
              </label>
            ))}
          </div>
        </section>
      </div>

      <footer>
        <button type="submit">Save</button>
        <span role="status">
          {isSaved && "Saved. Reload chess.com to apply."}
        </span>
      </footer>
    </form>
  );
};

const root = createRoot(document.getElementById("root")!);

root.render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>
);
