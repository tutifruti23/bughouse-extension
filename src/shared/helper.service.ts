const WAIT_FOR_TIMEOUT = 3000;
const WAIT_FOR_STEP = 50;

class HelperService {
  async waitTick(time?: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, time ?? 275));
  }

  async waitFor<T>(find: () => T, timeout = WAIT_FOR_TIMEOUT): Promise<T | null> {
    for (let waited = 0; waited < timeout; waited += WAIT_FOR_STEP) {
      const found = find();

      if (found) {
        return found;
      }

      await this.waitTick(WAIT_FOR_STEP);
    }

    return null;
  }

  getUserColor() {
    const isWhite = !document
      .querySelector(".chess-board,.board")
      ?.classList.contains("flipped");
    return isWhite ? "white" : "black";
  }
}

export const helperService = new HelperService();
