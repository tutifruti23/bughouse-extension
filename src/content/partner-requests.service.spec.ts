import { settingsService } from "../shared/settings.service";
import { partnerRequestService } from "./partner-requests.service";

const startGame = (hidePartnerRequests: boolean) => {
  const listeners: Record<string, () => void> = {};

  Object.assign(globalThis, {
    document: {
      addEventListener: (type: string, listener: () => void) => {
        listeners[type] = listener;
      },
    },
  });

  jest
    .spyOn(settingsService, "getFeaturesFlags")
    .mockImplementation((_features, callback) =>
      callback({ hidePartnerRequests } as Parameters<typeof callback>[0])
    );
  jest.spyOn(partnerRequestService, "handleClearMarks").mockReturnValue();
  const createBox = jest
    .spyOn(partnerRequestService, "createPartnerRequestsBox")
    .mockReturnValue();
  createBox.mockClear();

  partnerRequestService.flagsLoaded = false;
  partnerRequestService.gameStarted = false;
  partnerRequestService.init();
  listeners.bugGameStarted();

  return createBox;
};

describe("partnerRequestService", () => {
  it("does not create the box on game start when partner requests are hidden", () => {
    expect(startGame(true)).not.toHaveBeenCalled();
  });

  it("creates the box on game start when partner requests are visible", () => {
    expect(startGame(false)).toHaveBeenCalledTimes(1);
  });
});
