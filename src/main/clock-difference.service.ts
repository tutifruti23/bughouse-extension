import { GameInfo } from "./game-info.interface";

class ClockDifferenceService {
  private topUser = { name: "", time: 0, lag: 0 };
  private bottomUser = { name: "", time: 0, lag: 0 };
  private topPartnerUser = { name: "", time: 0, lag: 0 };
  private bottomPartnerUser = { name: "", time: 0, lag: 0 };

  init() {
    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => {
        if (event?.animationName !== "partnerBoardAppear") {
          return;
        }
        this.prepareUserNames();
      },
      false
    );
  }

  handleGameInfo(game: GameInfo) {
    const firstUser = game.players[0];
    const secondUser = game.players[1];

    if (game.status === "starting") {
      this.prepareUserNames();
    }

    [
      this.topUser,
      this.bottomUser,
      this.topPartnerUser,
      this.bottomPartnerUser,
    ].forEach((user) => {
      if (user.name === firstUser.uid) {
        user.time = game.clocks[0];
        user.lag = firstUser.lagms;
      }

      if (user.name === secondUser.uid) {
        user.time = game.clocks[1];
        user.lag = secondUser.lagms;
      }
    });

    this.calculateTimeDifference();
  }

  private prepareUserNames() {
    this.topUser.time = 0;
    this.topUser.name = document.querySelector(
      ".board-layout-top .cc-user-username-component"
    )!.innerHTML;

    this.bottomUser.time = 0;
    this.bottomUser.name = document.querySelector(
      ".board-layout-bottom .cc-user-username-component"
    )!.innerHTML;

    this.topPartnerUser.time = 0;
    this.topPartnerUser.name = document.querySelector(
      ".bughouse-player-top .user-username-component"
    )!.innerHTML;

    this.bottomPartnerUser.time = 0;
    this.bottomPartnerUser.name = document.querySelector(
      ".bughouse-player-bottom .user-username-component"
    )!.innerHTML;
  }

  private calculateTimeDifference() {
    if (
      this.topUser.time === 0 ||
      this.bottomUser.time === 0 ||
      this.topPartnerUser.time === 0 ||
      this.bottomPartnerUser.time === 0
    ) {
      return;
    }

    const topClock = document.querySelector(
      ".board-layout-top .clock-component"
    ) as HTMLDivElement;
    const bottomClock = document.querySelector(
      ".board-layout-bottom .clock-component"
    ) as HTMLDivElement;

    const partnerTopClock = document.querySelector(
      ".bughouse-player-top .clock-component"
    ) as HTMLDivElement;
    const partnerBottomClock = document.querySelector(
      ".bughouse-player-bottom .clock-component"
    ) as HTMLDivElement;

    this.updateClocks(
      topClock,
      bottomClock,
      partnerTopClock,
      partnerBottomClock
    );
    this.updateLags();
  }

  private updateClocks(
    topClock: HTMLDivElement,
    bottomClock: HTMLDivElement,
    partnerTopClock: HTMLDivElement,
    partnerBottomClock: HTMLDivElement
  ) {
    const partnerTopDifference = this.getTimeDifference(
      this.topPartnerUser.time,
      this.bottomUser.time
    );
    this.createDifferenceElement(partnerTopClock, partnerTopDifference);

    const bottomDifference = this.getTimeDifference(
      this.bottomUser.time,
      this.topPartnerUser.time
    );
    this.createDifferenceElement(bottomClock, bottomDifference);

    const partnerBottomDifference = this.getTimeDifference(
      this.bottomPartnerUser.time,
      this.topUser.time
    );
    this.createDifferenceElement(partnerBottomClock, partnerBottomDifference);

    const topDifference = this.getTimeDifference(
      this.topUser.time,
      this.bottomPartnerUser.time
    );
    this.createDifferenceElement(topClock, topDifference);
  }

  private createDifferenceElement(container: HTMLDivElement, time: string) {
    const box =
      container.querySelector(".time-difference") ??
      document.createElement("div");

    box.classList.remove("positive");
    box.classList.remove("negative");
    box.classList.add(
      "time-difference",
      time.startsWith("+") ? "positive" : "negative"
    );
    box.innerHTML = time;

    container.insertBefore(box, container.childNodes[1]);
  }

  private getTimeDifference(ms1: number, ms2: number) {
    // Obliczenie różnicy w milisekundach
    const diff = ms1 - ms2;

    // Obliczenie różnicy w sekundach i milisekundach
    const sign = diff >= 0 ? "+" : "-";
    const absDiff = Math.abs(diff);
    const seconds = Math.floor(absDiff / 10);
    const milliseconds = absDiff % 10;

    return `${sign}${seconds}.${milliseconds}`;
  }

  private updateLags() {
    function createLagBox(container: HTMLDivElement, time: number) {
      const elem =
        container.querySelector(".time-lag") ?? document.createElement("div");

      elem.classList.add("time-lag");

      elem.innerHTML = `${time}ms`;

      container.appendChild(elem);
    }

    const topLagBox = document.querySelector(
      ".board-layout-top .cc-user-block-component"
    ) as HTMLDivElement;
    createLagBox(topLagBox, this.topUser.lag);

    const bottomLagBox = document.querySelector(
      ".board-layout-bottom .cc-user-block-component"
    ) as HTMLDivElement;
    createLagBox(bottomLagBox, this.bottomUser.lag);

    const topPartnerLagBox = document.querySelector(
      ".bughouse-player-top .user-tagline-compact-row"
    ) as HTMLDivElement;
    createLagBox(topPartnerLagBox, this.topPartnerUser.lag);

    const bottomPartnerLagBox = document.querySelector(
      ".bughouse-player-bottom .user-tagline-compact-row"
    ) as HTMLDivElement;
    createLagBox(bottomPartnerLagBox, this.bottomPartnerUser.lag);
  }
}

export const clockDifferentService = new ClockDifferenceService();
