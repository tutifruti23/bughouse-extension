export interface PhraseButton {
  action: string;
  label?: string;
}

export const PHRASE_BUTTONS: PhraseButton[] = [
  { action: "Yes" },
  { action: "No" },
  { action: "Maybe" },
  { action: "OK" },
  { action: "Diags" },
  { action: "No diags" },
  { action: "Heavy" },
  { action: "No heavy" },
  { action: "Mates him" },
  { action: "Mates me" },
  { action: "Hard" },
  { action: "Fast" },
  { action: "I sit" },
  { action: "Coming" },
  { action: "ok now (Xrequests)", label: "OK now" },
];

export const EXTRA_PHRASE_BUTTONS: PhraseButton[] = [
  { action: "Cake" },
  { action: "NICE", label: "Nice" },
  { action: "BRB" },
  { action: "Sorry" },
  { action: "GREAT", label: "Great" },
  { action: "My Bad", label: "My bad" },
  { action: "STRONG", label: "Strong" },
  { action: "SO BAD", label: "So bad" },
];
