type Listener = (event?: { animationName: string }) => void;

const startPage = () => {
  const listeners: Record<string, Listener> = {};
  const container = { appendChild: jest.fn() };
  const createElement = () => ({
    setAttribute: jest.fn(),
    appendChild: jest.fn(),
    append: jest.fn(),
    addEventListener: jest.fn(),
    classList: { add: jest.fn(), toggle: jest.fn() },
    style: { setProperty: jest.fn() },
  });

  Object.assign(globalThis, {
    document: {
      addEventListener: (type: string, listener: Listener) => {
        listeners[type] = listener;
      },
      querySelector: () => container,
      getElementById: () => null,
      createElement,
    },
    localStorage: { getItem: () => null, setItem: jest.fn() },
    ResizeObserver: class {
      observe = jest.fn();
    },
  });

  jest.resetModules();
  const { bughouseChatService } = jest.requireActual<
    typeof import("./bughouse-chat.service")
  >("./bughouse-chat.service");
  jest
    .spyOn(bughouseChatService, "loadBughouseHistoryChat")
    .mockResolvedValue();
  bughouseChatService.init();
  listeners.loadBughouseChat();
  listeners.animationstart({ animationName: "mainAppear" });
  jest.advanceTimersByTime(2000);

  return { bughouseChatService, container, listeners };
};

describe("bughouseChatService", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("shows the chat when the socket connects after the page has loaded", () => {
    const { bughouseChatService, container } = startPage();

    expect(container.appendChild).not.toHaveBeenCalled();

    bughouseChatService.setChatSocket({} as WebSocket);
    jest.advanceTimersByTime(2000);

    expect(container.appendChild).toHaveBeenCalledTimes(1);
  });

  it("does not show the chat late when a normal game has started", () => {
    const { bughouseChatService, container, listeners } = startPage();

    listeners.normalGameStarted();
    bughouseChatService.setChatSocket({} as WebSocket);
    jest.advanceTimersByTime(2000);

    expect(container.appendChild).not.toHaveBeenCalled();
  });
});
