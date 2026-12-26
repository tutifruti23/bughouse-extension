interface UserSocketMessage {
  tid?: string;
  user: User;
}

interface User {
  id: string;
  uid: string;
  uuid: string;
}

class UserInfoService {
  user?: User;
  clientId = "";

  setUser(message: UserSocketMessage) {
    if (message?.tid !== "User") {
      return;
    }

    this.user = message.user;
  }

  setClientId(message: string) {
    if (this.clientId) {
      return;
    }

    const result = JSON.parse(message) as [{ clientId: string }];

    this.clientId = result[0].clientId;
  }
}

export const userInfoService = new UserInfoService();
