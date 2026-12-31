import { parseLastSuggestion } from "./partner-suggestion";
import { toSan } from "./san";

const getSan = (position: string, move: string, dropColor = "w") => {
  const pieces = new Map(
    position
      .split(" ")
      .filter(Boolean)
      .map((entry): [string, string] => [entry.slice(2), entry.slice(0, 2)])
  );
  const suggestion = parseLastSuggestion(JSON.stringify([move]));

  return suggestion && toSan(pieces, suggestion, dropColor);
};

describe("toSan", () => {
  it.each([
    ["piece move", "wng1", "g1f3", "Nf3"],
    ["piece capture", "wng1 bpf3", "g1f3", "Nxf3"],
    ["pawn move", "wpe2", "e2e4", "e4"],
    ["pawn capture", "wpe4 bpd5", "e4d5", "exd5"],
    ["en passant", "wpe5 bpd5", "e5d6", "exd6"],
    ["promotion to a knight", "wpe7", "e7e8n", "e8=N"],
    ["black capturing promotion", "bpb2 wra1", "b2a1q", "bxa1=Q"],
    ["promotion without a choice", "wpe7", "e7e8", "e8=Q"],
    ["short castling", "wke1 wrh1", "e1g1", "O-O"],
    ["long castling onto the rook", "bke8 bra8", "e8a8", "O-O-O"],
    ["king move", "wke1", "e1f1", "Kf1"],
    ["check", "wra1 bke8", "a1e1", "Re1+"],
    ["blocked check", "wra1 bke8 bpe7", "a1e1", "Re1"],
    ["discovered check", "wre1 wne4 bke8", "e4c3", "Nc3+"],
    ["file disambiguation", "wnb1 wnf3", "b1d2", "Nbd2"],
    ["rank disambiguation", "wra1 wra5", "a1a3", "R1a3"],
    ["full disambiguation", "wqa1 wqa3 wqc1", "a1c3", "Qa1c3"],
    ["pinned rival", "wke1 wne2 bre8 wnb1", "b1c3", "Nc3"],
    ["blocked rival", "wra1 wrh1 wke1", "a1d1", "Rd1"],
    ["drop", "bke8", "N@f7", "N@f7"],
    ["drop with check", "bke8", "N@f6", "N@f6+"],
    ["empty origin", "", "g1f3", "g1 \u2192 f3"],
    ["single square", "", "f7", "f7"],
  ])("formats %s", (_name, position, move, san) => {
    expect(getSan(position, move)).toBe(san);
  });

  it("uses the dropping side for checks", () => {
    expect(getSan("wke1 bke8", "Q@e2", "b")).toBe("Q@e2+");
    expect(getSan("wke1", "Q@e2", "w")).toBe("Q@e2");
  });
});
