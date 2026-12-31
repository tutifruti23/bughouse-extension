import { PartnerSuggestion } from "./partner-suggestion";

export type BoardPieces = Map<string, string>;

const FILES = "abcdefgh";
const KNIGHT_STEPS = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

const getCoordinates = (square: string) => [
  FILES.indexOf(square[0]),
  Number(square[1]) - 1,
];

const isPathClear = (pieces: BoardPieces, from: string, to: string) => {
  const [fromFile, fromRank] = getCoordinates(from);
  const [toFile, toRank] = getCoordinates(to);
  const distance = Math.max(
    Math.abs(toFile - fromFile),
    Math.abs(toRank - fromRank)
  );
  const fileStep = Math.sign(toFile - fromFile);
  const rankStep = Math.sign(toRank - fromRank);

  return Array.from({ length: distance - 1 }, (_, index) => index + 1).every(
    (step) =>
      !pieces.has(
        `${FILES[fromFile + fileStep * step]}${fromRank + rankStep * step + 1}`
      )
  );
};

const isAttacking = (pieces: BoardPieces, from: string, to: string) => {
  const [color, type] = pieces.get(from) ?? "";
  const [fromFile, fromRank] = getCoordinates(from);
  const [toFile, toRank] = getCoordinates(to);
  const files = toFile - fromFile;
  const ranks = toRank - fromRank;
  const isStraight = (files === 0) !== (ranks === 0);
  const isDiagonal = files !== 0 && Math.abs(files) === Math.abs(ranks);

  switch (type) {
    case "p":
      return Math.abs(files) === 1 && ranks === (color === "w" ? 1 : -1);
    case "n":
      return KNIGHT_STEPS.some(
        ([fileStep, rankStep]) => fileStep === files && rankStep === ranks
      );
    case "b":
      return isDiagonal && isPathClear(pieces, from, to);
    case "r":
      return isStraight && isPathClear(pieces, from, to);
    case "q":
      return (isStraight || isDiagonal) && isPathClear(pieces, from, to);
    case "k":
      return Math.max(Math.abs(files), Math.abs(ranks)) === 1;
    default:
      return false;
  }
};

const isInCheck = (pieces: BoardPieces, color: string) => {
  const entries = Array.from(pieces);
  const king = entries.find(([, piece]) => piece === `${color}k`);

  return (
    king !== undefined &&
    entries.some(
      ([square, piece]) =>
        piece[0] !== color && isAttacking(pieces, square, king[0])
    )
  );
};

const applyMove = (
  pieces: BoardPieces,
  from: string,
  to: string,
  piece = pieces.get(from) ?? ""
) => {
  const nextPieces = new Map(pieces);
  nextPieces.delete(from);
  nextPieces.set(to, piece);

  return nextPieces;
};

const getCheckSuffix = (pieces: BoardPieces, color: string) =>
  isInCheck(pieces, color === "w" ? "b" : "w") ? "+" : "";

const getDisambiguation = (pieces: BoardPieces, from: string, to: string) => {
  const piece = pieces.get(from) ?? "";
  const rivals = Array.from(pieces)
    .filter(
      ([square, otherPiece]) =>
        square !== from &&
        otherPiece === piece &&
        isAttacking(pieces, square, to) &&
        !isInCheck(applyMove(pieces, square, to), piece[0])
    )
    .map(([square]) => square);

  if (!rivals.length) {
    return "";
  }

  if (rivals.every((square) => square[0] !== from[0])) {
    return from[0];
  }

  if (rivals.every((square) => square[1] !== from[1])) {
    return from[1];
  }

  return from;
};

const getCastlingSan = (pieces: BoardPieces, from: string, to: string) => {
  const piece = pieces.get(from) ?? "";
  const [color, type] = piece;
  const homeRank = color === "w" ? "1" : "8";
  const isCastlingTarget =
    to[1] === homeRank &&
    ("cg".includes(to[0]) ||
      ("ah".includes(to[0]) && pieces.get(to) === `${color}r`));

  if (type !== "k" || from !== `e${homeRank}` || !isCastlingTarget) {
    return null;
  }

  const isKingSide = to[0] > "e";
  const [rookFrom, kingTo, rookTo] = isKingSide
    ? ["h", "g", "f"]
    : ["a", "c", "d"];
  const nextPieces = applyMove(
    applyMove(pieces, `${rookFrom}${homeRank}`, `${rookTo}${homeRank}`),
    from,
    `${kingTo}${homeRank}`,
    piece
  );

  return `${isKingSide ? "O-O" : "O-O-O"}${getCheckSuffix(nextPieces, color)}`;
};

export const toSan = (
  pieces: BoardPieces,
  { from, to, dropPiece, promotion }: PartnerSuggestion,
  dropColor: string
) => {
  if (dropPiece && to) {
    const nextPieces = new Map(pieces).set(to, `${dropColor}${dropPiece}`);

    return `${dropPiece.toUpperCase()}@${to}${getCheckSuffix(
      nextPieces,
      dropColor
    )}`;
  }

  if (!from || !to) {
    return from ?? "";
  }

  const piece = pieces.get(from);

  if (!piece) {
    return `${from} \u2192 ${to}`;
  }

  const castlingSan = getCastlingSan(pieces, from, to);

  if (castlingSan) {
    return castlingSan;
  }

  const [color, type] = piece;

  if (type === "p") {
    const isCapture = from[0] !== to[0];
    const isLastRank = to[1] === (color === "w" ? "8" : "1");
    const promotedType = isLastRank ? promotion ?? "q" : null;
    const nextPieces = applyMove(
      pieces,
      from,
      to,
      `${color}${promotedType ?? "p"}`
    );

    if (isCapture && !pieces.has(to)) {
      nextPieces.delete(`${to[0]}${from[1]}`);
    }

    return [
      isCapture ? `${from[0]}x` : "",
      to,
      promotedType ? `=${promotedType.toUpperCase()}` : "",
      getCheckSuffix(nextPieces, color),
    ].join("");
  }

  return [
    type.toUpperCase(),
    getDisambiguation(pieces, from, to),
    pieces.has(to) ? "x" : "",
    to,
    getCheckSuffix(applyMove(pieces, from, to), color),
  ].join("");
};
