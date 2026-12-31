import {
  getSquareAt,
  getSquareCenter,
  getSquareFromClass,
  parseLastSuggestion,
} from "./partner-suggestion";

const area = { left: 100, top: 50, width: 160, height: 160 };

describe("parseLastSuggestion", () => {
  it("returns only the last arrow", () => {
    expect(parseLastSuggestion('["e2e4","g1f3"]')).toEqual({
      from: "g1",
      to: "f3",
    });
  });

  it("supports a promotion", () => {
    expect(parseLastSuggestion('["e7e8n"]')).toEqual({
      from: "e7",
      to: "e8",
      promotion: "n",
    });
  });

  it("supports a drop from hand", () => {
    expect(parseLastSuggestion('["N@f7"]')).toEqual({
      dropPiece: "n",
      to: "f7",
    });
  });

  it("supports a single marked square", () => {
    expect(parseLastSuggestion('["f7"]')).toEqual({
      from: "f7",
      to: undefined,
    });
  });

  it.each([
    "[]",
    "[hello]",
    "[null]",
    '["z9a1"]',
    '["K@f7"]',
    '["e7e8k"]',
    '["e7q"]',
    '["<b>x</b>"]',
  ])("ignores %s", (message) => {
    expect(parseLastSuggestion(message)).toBeNull();
  });
});

describe("board squares", () => {
  it("maps the pointer to a square for both orientations", () => {
    expect(getSquareAt(area, false, 101, 209)).toBe("a1");
    expect(getSquareAt(area, true, 101, 209)).toBe("h8");
  });

  it("returns null outside the board", () => {
    expect(getSquareAt(area, false, 99, 60)).toBeNull();
    expect(getSquareAt(area, false, 120, 210)).toBeNull();
  });

  it.each([false, true])(
    "round-trips square centers, flipped: %s",
    (flipped) => {
      const { x, y } = getSquareCenter("g1", flipped);

      expect(getSquareAt(area, flipped, 100 + x * 20, 50 + y * 20)).toBe("g1");
    }
  );

  it("reads the square from the chess.com class", () => {
    expect(getSquareFromClass("highlight square-71")).toBe("g1");
  });
});
