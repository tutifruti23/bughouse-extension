export interface PartnerSuggestion {
  from?: string;
  to?: string;
  dropPiece?: string;
  promotion?: string;
}

interface BoardArea {
  left: number;
  top: number;
  width: number;
  height: number;
}

const FILES = "abcdefgh";
const SUGGESTION_PATTERN = /^([a-h][1-8])(?:([a-h][1-8])([qn])?)?$/;
const DROP_PATTERN = /^([PNBRQ])@([a-h][1-8])$/;

export const parseLastSuggestion = (
  message: string
): PartnerSuggestion | null => {
  try {
    const suggestions: unknown = JSON.parse(message);

    if (!Array.isArray(suggestions)) {
      return null;
    }

    const suggestion = String(suggestions[suggestions.length - 1]);
    const drop = DROP_PATTERN.exec(suggestion);

    if (drop) {
      return { dropPiece: drop[1].toLowerCase(), to: drop[2] };
    }

    const match = SUGGESTION_PATTERN.exec(suggestion);

    return match && { from: match[1], to: match[2], promotion: match[3] };
  } catch {
    return null;
  }
};

export const isPointInside = (
  area: BoardArea,
  clientX: number,
  clientY: number
) =>
  clientX >= area.left &&
  clientX < area.left + area.width &&
  clientY >= area.top &&
  clientY < area.top + area.height;

export const getSquareAt = (
  area: BoardArea,
  isFlipped: boolean,
  clientX: number,
  clientY: number
): string | null => {
  const column = Math.floor(((clientX - area.left) / area.width) * 8);
  const row = Math.floor(((clientY - area.top) / area.height) * 8);

  if (!(column >= 0 && column < 8 && row >= 0 && row < 8)) {
    return null;
  }

  return isFlipped
    ? `${FILES[7 - column]}${row + 1}`
    : `${FILES[column]}${8 - row}`;
};

export const getSquareCenter = (square: string, isFlipped: boolean) => {
  const column = FILES.indexOf(square[0]);
  const row = 8 - Number(square[1]);

  return {
    x: (isFlipped ? 7 - column : column) + 0.5,
    y: (isFlipped ? 7 - row : row) + 0.5,
  };
};

export const getSquareFromClass = (className: string) => {
  const match = /(?:^|\s)square-([1-8])([1-8])(?:\s|$)/.exec(className);

  return match && `${FILES[Number(match[1]) - 1]}${match[2]}`;
};
