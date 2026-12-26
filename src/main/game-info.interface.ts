export interface GameInfo {
  status: string;
  players: GameInfoPlayer[];
  clocks: number[];
}

export interface GameInfoPlayer {
  lagms: number;
  uid: string;
  id: string;
}
