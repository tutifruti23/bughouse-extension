import { GameInfo } from "./game-info.interface";

interface PlayerClock {
  time: number;
  lag: number;
  isRunning: boolean;
  receivedAt: number;
}

export interface VisibleClock {
  time: number | null;
  precision: number;
  isRunning: boolean;
}

const TENTHS_PER_SECOND = 10;

export const parseClockText = (text: string) => {
  const match = /^(?:(\d+):)?(\d+):(\d+)(?:\.(\d))?$/.exec(text.trim());

  if (!match) {
    return null;
  }

  const [, hours = "0", minutes, seconds, tenths] = match;
  const totalSeconds =
    Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);

  return {
    time: totalSeconds * TENTHS_PER_SECOND + Number(tenths ?? 0),
    precision: tenths === undefined ? TENTHS_PER_SECOND : 1,
  };
};

export const formatDifference = (difference: number) => {
  const tenths = Math.round(Math.abs(difference));
  const sign = difference < 0 && tenths > 0 ? "-" : "+";
  const seconds = Math.floor(tenths / TENTHS_PER_SECOND);

  return `${sign}${seconds}.${tenths % TENTHS_PER_SECOND}`;
};

export class ClockTracker {
  private clocks = new Map<string, PlayerClock>();

  update(game: GameInfo, now: number) {
    const previousTimes = game.players.map(
      ({ uid }) => this.clocks.get(uid)?.time
    );
    const isStarting = game.status === "starting";
    const moverIndex = isStarting
      ? -1
      : game.clocks.findIndex(
          (time, index) =>
            previousTimes[index] !== undefined && previousTimes[index] !== time
        );

    game.players.forEach(({ uid, lagms }, index) => {
      this.clocks.set(uid, {
        time: game.clocks[index],
        lag: lagms,
        isRunning: moverIndex !== -1 && moverIndex !== index,
        receivedAt: now,
      });
    });
  }

  getLag(name: string) {
    return this.clocks.get(name)?.lag ?? null;
  }

  getTime(name: string, visibleClock: VisibleClock | null, now: number) {
    const clock = this.clocks.get(name);
    const visibleTime = visibleClock?.time ?? null;

    if (!clock) {
      return visibleTime;
    }

    const isRunning = visibleClock?.isRunning ?? clock.isRunning;
    const elapsed = isRunning
      ? ((now - clock.receivedAt) / 1000) * TENTHS_PER_SECOND
      : 0;
    const estimatedTime = Math.max(0, clock.time - elapsed);

    if (!visibleClock || visibleTime === null) {
      return estimatedTime;
    }

    return Math.min(
      Math.max(estimatedTime, visibleTime),
      visibleTime + visibleClock.precision - 1
    );
  }
}
