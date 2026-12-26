import { bughouseChatParticipantsService } from "./main/bughouse-chat-participants.service";
import { bughouseChatService } from "./main/bughouse-chat.service";
import { clockDifferentService } from "./main/clock-difference.service";
import { userInfoService } from "./main/user-info.service";

const originalSend = WebSocket.prototype.send;
const sockets: WebSocket[] = [];
WebSocket.prototype.send = function (...args) {
  if (sockets.indexOf(this) === -1) {
    sockets.push(this);

    if (this.url.startsWith("wss://www.chess.com/pubsub")) {
      bughouseChatService.setChatSocket(this);

      const handler = this.onmessage as any;

      this.onmessage = (...args) => {
        try {
          const event = args[0];
          const data = event.data;

          bughouseChatService.handleExtensionChatInfo(data);
        } finally {
          handler(...args);
        }
      };
    }

    if (this.url === "wss://live2.chess.com/cometd") {
      const handler = this.onmessage as any;
      bughouseChatParticipantsService.setGameSocket(this);

      try {
        if (args[0] && args[0].toString().includes(`"clientId"`)) {
          userInfoService.setClientId(args[0] as string);
        }
      } catch {}

      this.onmessage = (...args) => {
        try {
          const event = args[0];

          if (event.data.includes(`"channel":"/game`)) {
            const data = JSON.parse(event.data);
            bughouseChatService.handleGameInfo(data[0].data.game);
            clockDifferentService.handleGameInfo(data[0].data.game);
          }

          if (event.data.includes(`"channel":"/service/user`)) {
            const data = JSON.parse(event.data);
            userInfoService.setUser(data[0].data);
          }

          if (event.data.includes(`"tid":"RequestBughousePair"`)) {
            const data = JSON.parse(event.data);
            bughouseChatParticipantsService.handlePartnerRequest(data[0].data);
          }
        } finally {
          handler(...args);
        }
      };
    }
  }

  return originalSend.call(this, ...args);
};

bughouseChatService.init();
clockDifferentService.init();
