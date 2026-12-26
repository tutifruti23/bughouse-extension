const CONNECTION_CHECK_INTERVAL = 2000;
const OFFLINE_CHECKS_BEFORE_RELOAD = 3;

class AutoReconnectService {
  private offlineChecks = 0;

  init() {
    setInterval(() => this.checkConnection(), CONNECTION_CHECK_INTERVAL);

    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => this.autoReconnect(event),
      false
    );
  }

  private checkConnection() {
    if (!document.querySelector(".connection-component.connection-offline")) {
      this.offlineChecks = 0;

      return;
    }

    this.offlineChecks++;

    if (
      this.offlineChecks < OFFLINE_CHECKS_BEFORE_RELOAD ||
      !navigator.onLine
    ) {
      return;
    }

    window.location.reload();
  }

  private autoReconnect(event: AnimationEvent) {
    if (event.animationName !== "alertAppear") {
      return;
    }

    const message = document.querySelector(
      "#widget-alert-flash .alerts-message"
    );

    if (message?.innerHTML.startsWith("You have been disconnected")) {
      window.location.reload();
    }
  }
}

export const autoReconnectService = new AutoReconnectService();
