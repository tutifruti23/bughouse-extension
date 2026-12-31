import {
  ClockTracker,
  formatDifference,
  parseClockText,
  VisibleClock,
} from "./clock-tracker";
import { GameInfo } from "./game-info.interface";

interface ClockSeat {
  nameSelector: string;
  clockSelector: string;
  lagSelector: string;
  name: string;
}

const REFRESH_INTERVAL = 100;

const createMainSeat = (position: string): ClockSeat => ({
  nameSelector: `.board-layout-${position} .cc-user-username-component`,
  clockSelector: `.board-layout-${position} .clock-component`,
  lagSelector: `.board-layout-${position} .cc-user-block-component`,
  name: "",
});

const createPartnerSeat = (position: string): ClockSeat => ({
  nameSelector: `.bughouse-player-${position} .user-username-component`,
  clockSelector: `.bughouse-player-${position} .clock-component`,
  lagSelector: `.bughouse-player-${position} .user-tagline-compact-row`,
  name: "",
});

class ClockDifferenceService {
  private tracker = new ClockTracker();
  private refreshInterval?: number;

  private seats = {
    top: createMainSeat("top"),
    bottom: createMainSeat("bottom"),
    partnerTop: createPartnerSeat("top"),
    partnerBottom: createPartnerSeat("bottom"),
  };

  init() {
    document.addEventListener("animationstart", (event: AnimationEvent) => {
      if (event.animationName === "partnerBoardAppear") {
        this.startRefreshing();
      }
    });
  }

  handleGameInfo(game: GameInfo) {
    if (game.status === "starting") {
      this.forgetPartnerNames();
    }

    this.tracker.update(game, performance.now());
  }

  private startRefreshing() {
    this.refresh();
    this.refreshInterval ??= window.setInterval(
      () => this.refresh(),
      REFRESH_INTERVAL
    );
  }

  private forgetPartnerNames() {
    this.seats.partnerTop.name = "";
    this.seats.partnerBottom.name = "";
  }

  private refresh() {
    const { top, bottom, partnerTop, partnerBottom } = this.seats;

    this.refreshPair(bottom, partnerTop);
    this.refreshPair(top, partnerBottom);
  }

  private refreshPair(mainSeat: ClockSeat, partnerSeat: ClockSeat) {
    const mainTime = this.getSeatTime(mainSeat);
    const partnerTime = this.getSeatTime(partnerSeat);
    const difference =
      mainTime === null || partnerTime === null ? null : mainTime - partnerTime;

    this.renderDifference(mainSeat, difference);
    this.renderDifference(partnerSeat, difference && -difference);
    this.renderLag(mainSeat, difference !== null);
    this.renderLag(partnerSeat, difference !== null);
  }

  private getSeatTime(seat: ClockSeat) {
    seat.name =
      document.querySelector(seat.nameSelector)?.textContent?.trim() ||
      seat.name;

    return this.tracker.getTime(
      seat.name,
      this.readVisibleClock(seat),
      performance.now()
    );
  }

  private readVisibleClock(seat: ClockSeat): VisibleClock | null {
    const clock = document.querySelector(seat.clockSelector);

    if (!clock) {
      return null;
    }

    const text = clock.querySelector('[role="timer"]')?.textContent ?? "";
    const { time, precision } = parseClockText(text) ?? {
      time: null,
      precision: 1,
    };

    return {
      time,
      precision,
      isRunning: clock.classList.contains("clock-player-turn"),
    };
  }

  private renderDifference(seat: ClockSeat, difference: number | null) {
    const clock = document.querySelector(seat.clockSelector);
    const currentBox = clock?.querySelector(".time-difference");

    if (!clock || difference === null) {
      currentBox?.remove();

      return;
    }

    const text = formatDifference(difference);

    if (currentBox?.textContent === text) {
      return;
    }

    const box = currentBox ?? document.createElement("div");
    box.className = `time-difference ${
      text.startsWith("+") ? "positive" : "negative"
    }`;
    box.textContent = text;

    if (!currentBox) {
      clock.insertBefore(box, clock.querySelector('[role="timer"]'));
    }
  }

  private renderLag(seat: ClockSeat, isVisible: boolean) {
    const container = document.querySelector(seat.lagSelector);
    const currentBox = container?.querySelector(".time-lag");
    const lag = this.tracker.getLag(seat.name);

    if (!container || !isVisible || lag === null) {
      currentBox?.remove();

      return;
    }

    const text = `${lag}ms`;

    if (currentBox?.textContent === text) {
      return;
    }

    const box = currentBox ?? document.createElement("div");
    box.className = "time-lag";
    box.textContent = text;

    if (!currentBox) {
      container.appendChild(box);
    }
  }
}

export const clockDifferentService = new ClockDifferenceService();
