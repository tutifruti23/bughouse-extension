import {
  ClockTracker,
  formatDifference,
  parseClockText,
} from "./clock-tracker";

const createGame = (
  names: [string, string],
  clocks: [number, number],
  status = "in_progress"
) => ({
  status,
  clocks,
  players: names.map((uid) => ({ uid, id: uid, lagms: 50 })),
});

describe("ClockTracker", () => {
  it("keeps ticking between moves", () => {
    const tracker = new ClockTracker();
    tracker.update(createGame(["me", "rival"], [1800, 1800]), 0);
    tracker.update(createGame(["me", "rival"], [1750, 1800]), 5000);

    expect(tracker.getTime("me", null, 15000)).toBe(1750);
    expect(tracker.getTime("rival", null, 15000)).toBe(1700);
  });

  it("is not affected by the other game starting", () => {
    const tracker = new ClockTracker();
    tracker.update(createGame(["me", "rival"], [1800, 1800], "starting"), 0);
    tracker.update(createGame(["pal", "other"], [1800, 1800], "starting"), 10);

    expect(tracker.getTime("me", null, 20)).toBe(1800);
  });

  it("stays within the time shown on the page", () => {
    const tracker = new ClockTracker();
    tracker.update(createGame(["me", "rival"], [1800, 1800]), 0);
    const visibleClock = { time: 1800, precision: 10, isRunning: true };

    expect(tracker.getTime("me", visibleClock, 30000)).toBe(1800);
    expect(tracker.getTime("me", { ...visibleClock, time: 1490 }, 30000)).toBe(
      1499
    );
  });

  it("keeps the tenths from the game data when the page shows full seconds", () => {
    const tracker = new ClockTracker();
    tracker.update(createGame(["me", "rival"], [1754, 1238]), 0);
    const visibleClock = { precision: 10, isRunning: false };

    expect(tracker.getTime("me", { ...visibleClock, time: 1750 }, 5000)).toBe(
      1754
    );
    expect(
      tracker.getTime("rival", { ...visibleClock, time: 1230 }, 5000)
    ).toBe(1238);
  });

  it("uses the shown time before any game data arrives", () => {
    const tracker = new ClockTracker();

    expect(
      tracker.getTime("me", { time: 890, precision: 10, isRunning: true }, 0)
    ).toBe(890);
    expect(tracker.getTime("me", null, 0)).toBeNull();
  });
});

describe("parseClockText", () => {
  it.each([
    ["1:29", 890, 10],
    ["0:06.0", 60, 1],
    ["1:02:03", 37230, 10],
  ])("parses %s", (text, time, precision) => {
    expect(parseClockText(text)).toEqual({ time, precision });
  });

  it("ignores other text", () => {
    expect(parseClockText("--")).toBeNull();
  });
});

describe("formatDifference", () => {
  it.each([
    [394, "+39.4"],
    [-395, "-39.5"],
    [1203, "+120.3"],
    [34, "+3.4"],
    [-99.7, "-10.0"],
    [-0.2, "+0.0"],
  ])("formats %s as %s", (difference, text) => {
    expect(formatDifference(difference)).toBe(text);
  });
});
