import { audioService } from "../shared/audio.service";
import { helperService } from "../shared/helper.service";
import { userInfoService } from "./user-info.service";

interface UserInfo {
  username: string;
  id: string;
}

class BughouseChatParticipantsService {
  particpantsBoxId = "bughouseChatParticipants";

  private gameSocket?: WebSocket;

  setGameSocket(socket: WebSocket) {
    if (this.gameSocket) {
      return;
    }

    this.gameSocket = socket;
  }

  async updateParticipants() {
    const data = await fetch(
      "https://www.chess.com/service/chat/club/737009/participants",
      {
        method: "GET",
        headers: {
          Accept: "application/json, text/plain",
          "Content-Type": "application/json;charset=UTF-8",
        },
      }
    );

    const result = (await data.json()) as {
      details: { [key: string]: UserInfo };
    };

    const box = document.getElementById(this.particpantsBoxId);

    if (!box) {
      return;
    }

    box.innerHTML = "";

    Object.entries(result.details).forEach((entry) => {
      box.appendChild(this.createParticpantElement(entry[1]));
    });
  }

  createParticpantElement(userInfo: UserInfo) {
    const id = `popover-${userInfo.id}`;

    const box = document.createElement("div");
    box.classList.add("bughouse-chat__popover-box");
    box.setAttribute("data-id", userInfo.id);
    box.setAttribute("data-username", userInfo.username);

    const popoverContent = document.createElement("div");
    popoverContent.classList.add("bughouse-chat__popover-content");
    popoverContent.setAttribute("id", id);
    popoverContent.style.display = "none";

    const closeButton = document.createElement("button");
    closeButton.innerHTML = `Close`;

    closeButton.addEventListener("click", () => {
      popoverContent.style.display = "none";
    });

    const partnerButton = document.createElement("button");
    partnerButton.innerHTML = `Partner`;
    partnerButton.classList.add("partner");

    partnerButton.addEventListener("click", () => {
      this.makePartnerRequest(userInfo.username);
      popoverContent.style.display = "none";
    });

    const acceptButton = document.createElement("button");
    acceptButton.innerHTML = `Accept`;
    acceptButton.classList.add("accept");

    acceptButton.addEventListener("click", () => {
      this.acceptPartnerRequest(userInfo);
      popoverContent.style.display = "none";
    });

    popoverContent.appendChild(acceptButton);
    popoverContent.appendChild(partnerButton);
    popoverContent.appendChild(closeButton);

    const popover = document.createElement("a");
    popover.classList.add("bughouse-chat__popover");
    popover.innerHTML = userInfo.username;
    popover.addEventListener("click", () => {
      popoverContent.style.display = "initial";
    });

    box.appendChild(popover);
    box.appendChild(popoverContent);

    return box;
  }

  private acceptPartnerRequest(userInfo: UserInfo) {
    if (!this.gameSocket) {
      return;
    }

    const message = [
      {
        channel: "/service/game",
        data: {
          from: userInfoService.user?.uid,
          tid: "AcceptBughousePairRequest",
          to: userInfo.username,
        },
        id: "5",
        clientId: userInfoService.clientId,
      },
    ];

    this.gameSocket.send(JSON.stringify(message));
  }

  private makePartnerRequest(userName: string) {
    if (!this.gameSocket) {
      return;
    }

    const message = [
      {
        channel: "/service/game",
        data: {
          from: userInfoService.user?.uid,
          tid: "RequestBughousePair",
          to: userName,
        },
        id: "10",
        clientId: userInfoService.clientId,
      },
    ];

    this.gameSocket.send(JSON.stringify(message));
  }

  async handlePartnerRequest(message: {
    from: { id: string };
    to: { id: string };
  }) {
    await helperService.waitTick(3000);

    audioService.play("partnership request");

    const tab = document.querySelector(
      ".bughouse-chat__online"
    ) as HTMLDivElement;
    tab?.click();

    await helperService.waitTick(500);

    const elem = document.querySelector(
      `.bughouse-chat__popover-box[data-id="${message.from.id}"]`
    );

    elem?.classList.add("active");
  }
}

export const bughouseChatParticipantsService =
  new BughouseChatParticipantsService();
