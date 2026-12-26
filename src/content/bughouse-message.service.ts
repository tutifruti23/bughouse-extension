import { chatService } from "./chat.service";
import { partnerRequestService } from "./partner-requests.service";

export type BughouseMessageActionType =
  | "ok now (Xrequests)"
  | "X own"
  | "sit(1)"
  | "sit"
  | "go(2)"
  | "go"
  | "+"
  | "-"
  | "-Q"
  | "+Q"
  | "-R"
  | "+R"
  | "-N"
  | "+N"
  | "-B"
  | "+B"
  | "-P"
  | "+P"
  | string;

class BughouseMessageService {
  makeAction(action: BughouseMessageActionType) {
    switch (action) {
      case "ok now (Xrequests)":
        chatService.sendChatMessage("ok now");
        break;
      case "X own":
        partnerRequestService.handleClearMarks();
        break;
      case "sit(1)":
      case "sit":
        chatService.clickBughouseAction("st");
        break;
      case "go(2)":
      case "go":
        chatService.clickBughouseAction("ns");
        break;
      case "+":
        chatService.clickBughouseAction("tp");
        break;
      case "-":
        chatService.clickBughouseAction("nt");
        break;
      case "-Q":
        chatService.clickBughouseAction("no-bq");
        break;
      case "+Q":
        chatService.clickBughouseAction("bq");
        break;
      case "-R":
        chatService.clickBughouseAction("no-br");
        break;
      case "+R":
        chatService.clickBughouseAction("br");
        break;
      case "-B":
        chatService.clickBughouseAction("no-bb");
        break;
      case "+B":
        chatService.clickBughouseAction("bb");
        break;
      case "-N":
        chatService.clickBughouseAction("no-bn");
        break;
      case "+N":
        chatService.clickBughouseAction("bn");
        break;
      case "-P":
        chatService.clickBughouseAction("no-bp");
        break;
      case "+P":
        chatService.clickBughouseAction("bp");
        break;
      default:
        chatService.sendChatMessage(action);
    }
  }
}

export const bughouseMessageService = new BughouseMessageService();
