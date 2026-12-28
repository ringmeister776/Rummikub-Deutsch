import { Tile, TileSet, Player, TurnSnapshot, BotDifficulty } from './types.ts';
import { createDeck, shuffleDeck } from './deck.ts';
import { validateBoard, validateTileSet, autoOrderSet } from './validator.ts';

export class RummikubGame {
  deck: Tile[] = [];
  players: Player[] = [];
  currentPlayerIndex: number = 0;
  board: TileSet[] = [];

  // 턴 시작 시점의 스냅샷 (되돌리기 / 롤백용)
  snapshot: TurnSnapshot | null = null;

  isGameOver: boolean = false;
  winner: Player | null = null;
  logs: string[] = [];
  initialMeldThreshold: number = 30; // 첫 등록 최소 점수 (기본 30점, 슬라이더로 1~30 조절 가능)

  constructor() {}

  /** 첫 등록 최소 점수 설정 (0, 10, 20, 30점 조절 가능) */
  setInitialMeldThreshold(threshold: number): void {
    this.initialMeldThreshold = Math.max(0, Math.min(30, Math.floor(threshold)));
  }

  /**
   * 새 게임을 시작합니다.
   * @param botCount 봇 플레이어 수 (1, 2, 3) - 기본값 3
   */
  start(botCount: number = 3): void {
    const rawDeck = createDeck();
    this.deck = shuffleDeck(rawDeck);
    this.board = [];
    this.isGameOver = false;
    this.winner = null;
    this.logs = [];

    // 플레이어 목록 구성 (플레이어 1명 + 봇 N명)
    this.players = [
      {
        id: 'player-1',
        name: 'Ich (Spieler)',
        isAi: false,
        hand: [],
        hasInitialMeld: false,
      },
    ];

    // 봇 생성: 난이도는 고급(expert)과 최고급(master) 중 하나를 무작위 할당
    const botNames = ['Alpha-Bot', 'Beta-Bot', 'Gamma-Bot'];

    for (let i = 0; i < botCount; i++) {
      const name = botNames[i] || `Bot ${i + 1}`;
      const difficulty: BotDifficulty = Math.random() < 0.5 ? 'expert' : 'master';
      this.players.push({
        id: `bot-${i + 1}`,
        name,
        isAi: true,
        difficulty,
        hand: [],
        hasInitialMeld: false,
      });
    }

    // 각 플레이어에게 타일 14장 배분
    for (const player of this.players) {
      player.hand = this.deck.splice(0, 14);
    }

    this.currentPlayerIndex = 0;
    this.startTurn();
    this.addLog(`Spiel gestartet! (1 Spieler + ${botCount} Bots)`);
  }

  getCurrentPlayer(): Player {
    return this.players[this.currentPlayerIndex];
  }

  /**
   * 턴 시작 시 현재 상태 스냅샷 저장
   */
  startTurn(): void {
    const current = this.getCurrentPlayer();
    this.snapshot = {
      board: JSON.parse(JSON.stringify(this.board)),
      hand: JSON.parse(JSON.stringify(current.hand)),
      hasInitialMeld: current.hasInitialMeld,
    };
  }

  /**
   * 현재 턴 변경사항 되돌리기 (Undo / Reset)
   */
  resetTurn(): void {
    if (!this.snapshot) return;
    this.board = JSON.parse(JSON.stringify(this.snapshot.board));
    const current = this.getCurrentPlayer();
    current.hand = JSON.parse(JSON.stringify(this.snapshot.hand));
    if (this.snapshot.hasInitialMeld !== undefined) {
      current.hasInitialMeld = this.snapshot.hasInitialMeld;
    }
    this.cleanupEmptySets();
    this.addLog(`${current.name} hat seine Steine zurückgesetzt.`);
  }

  /**
   * 턴 동안 핸드에서 낸 타일 수 확인
   */
  getTilesPlayedInTurn(): Tile[] {
    if (!this.snapshot) return [];
    const currentHandIds = new Set(this.getCurrentPlayer().hand.map((t) => t.id));
    return this.snapshot.hand.filter((t) => !currentHandIds.has(t.id));
  }

  /**
   * 이번 턴에 보드나 손패가 변경되었는지 확인
   */
  isTurnModified(): boolean {
    if (!this.snapshot) return false;
    const current = this.getCurrentPlayer();
    if (current.hand.length !== this.snapshot.hand.length) return true;
    const snapshotHandIds = new Set(this.snapshot.hand.map((t) => t.id));
    if (current.hand.some((t) => !snapshotHandIds.has(t.id))) return true;

    // 보드 세트 구성 비교
    const currentBoardStr = this.board.map((s) => s.map((t) => t.id).join(',')).join('|');
    const snapshotBoardStr = this.snapshot.board.map((s) => s.map((t) => t.id).join(',')).join('|');
    return currentBoardStr !== snapshotBoardStr;
  }

  /**
   * 보드의 빈 세트 정리
   */
  cleanupEmptySets(): void {
    this.board = this.board.filter((s) => s.length > 0);
  }

  /**
   * 타일 뽑기 (풀에서 1장 획득 후 턴 종료)
   */
  drawTile(): { success: boolean; tile?: Tile; error?: string } {
    // 만약 이미 보드를 건드렸거나 타일을 냈다면 원상복구 후 뽑아야 함
    if (this.isTurnModified()) {
      this.resetTurn();
    }

    if (this.deck.length === 0) {
      this.nextTurn();
      return { success: false, error: 'Keine Steine mehr übrig. Der Zug wird weitergegeben.' };
    }

    const drawn = this.deck.shift()!;
    const player = this.getCurrentPlayer();
    player.hand.push(drawn);
    this.addLog(`${player.name} hat 1 Stein gezogen.`);

    this.nextTurn();
    return { success: true, tile: drawn };
  }

  /**
   * 턴 종료 및 유효성 검사
   */
  endTurn(): { success: boolean; error?: string } {
    const player = this.getCurrentPlayer();
    const playedTiles = this.getTilesPlayedInTurn();

    if (playedTiles.length === 0) {
      return {
        success: false,
        error: 'Du musst mindestens 1 Stein ablegen oder einen Stein ziehen (Pass).',
      };
    }

    this.cleanupEmptySets();

    // 1. 보드 유효성 검사
    const boardValidation = validateBoard(this.board);
    if (!boardValidation.valid) {
      return {
        success: false,
        error: `Auf dem Brett befinden sich ${boardValidation.invalidSetIndices.length} ungültige Sätze. Alle Sätze müssen Reihen oder Gruppen mit mindestens 3 Steinen sein.`,
      };
    }

    // 2. 첫 등록(Initial Meld) 규칙 검증
    if (!player.hasInitialMeld) {
      const meldResult = this.checkInitialMeld(playedTiles);
      if (!meldResult.valid) {
        return {
          success: false,
          error: meldResult.error || `Die erste Anmeldung muss nur mit eigenen Steinen einen Satz mit insgesamt mindestens ${this.initialMeldThreshold} Punkten bilden.`,
        };
      }
      player.hasInitialMeld = true;
      this.addLog(`🎉 ${player.name} hat die erste Anmeldung (mind. ${this.initialMeldThreshold} Punkte) erfolgreich abgeschlossen!`);
    }

    // 세트들 깔끔하게 자동 정렬
    this.board = this.board.map((set) => autoOrderSet(set));

    // 3. 승리 조건 검사
    if (player.hand.length === 0) {
      this.isGameOver = true;
      this.winner = player;
      this.addLog(`🏆 ${player.name} hat alle Steine abgelegt und gewonnen!`);
      return { success: true };
    }

    this.addLog(`${player.name} hat den Zug beendet. (${playedTiles.length} Steine abgelegt)`);
    this.nextTurn();
    return { success: true };
  }

  /**
   * 첫 등록 검증:
   * 턴 동안 낸 타일들만으로 30점 이상의 완전한 세트들이 구성되었는지 확인
   * (첫 등록 턴에는 기존 보드의 타일과 합칠 수 없음)
   */
  private checkInitialMeld(playedTiles: Tile[]): { valid: boolean; error?: string } {
    const playedIds = new Set(playedTiles.map((t) => t.id));

    // 보드의 세트 중 이번 턴에 낸 타일로만 구성된 완전히 새로운 세트들만 찾아야 함
    // 만약 기존 세트에 타일을 덧붙였다면 첫 등록 위반!
    const snapshotBoardTiles = new Set(
      (this.snapshot?.board || []).flatMap((s) => s.map((t) => t.id))
    );

    let totalScore = 0;
    const newSets: TileSet[] = [];

    for (const set of this.board) {
      const hasPlayedTile = set.some((t) => playedIds.has(t.id));
      const hasOldTile = set.some((t) => snapshotBoardTiles.has(t.id));

      if (hasPlayedTile && hasOldTile) {
        return {
          valid: false,
          error: 'Vor der ersten Anmeldung dürfen keine Steine mit dem bestehenden Brett kombiniert werden.',
        };
      }

      if (hasPlayedTile && !hasOldTile) {
        // 순수하게 이번 턴에 낸 타일로만 구성된 세트
        const validation = validateTileSet(set);
        if (!validation.valid || !validation.score) {
          return { valid: false, error: 'Der anzumeldende Satz entspricht nicht den Regeln.' };
        }
        totalScore += validation.score;
        newSets.push(set);
      }
    }

    if (totalScore < this.initialMeldThreshold) {
      return {
        valid: false,
        error: `Die Gesamtpunktzahl der ersten Anmeldung muss mindestens ${this.initialMeldThreshold} Punkte betragen. (Aktuell: ${totalScore} Punkte)`,
      };
    }

    return { valid: true };
  }

  /**
   * 다음 플레이어로 턴 넘기기
   */
  nextTurn(): void {
    if (this.isGameOver) return;
    this.cleanupEmptySets();
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
    this.startTurn();
  }

  /**
   * 핸드 정렬: 숫자별 (7 7 7) 또는 색상별 (7 8 9)
   */
  sortHand(player: Player, by: 'color' | 'number'): void {
    const colorOrder: Record<string, number> = { black: 1, blue: 2, red: 3, yellow: 4, joker: 5 };

    if (by === 'number') {
      // 숫자 우선 정렬 (1 1 1 2 2 ...)
      player.hand.sort((a, b) => {
        if (a.isJoker) return 1;
        if (b.isJoker) return -1;
        if (a.value !== b.value) return a.value - b.value;
        return (colorOrder[a.color] || 0) - (colorOrder[b.color] || 0);
      });
    } else {
      // 색상 우선 정렬 (검1 2 3, 파1 2 3 ...)
      player.hand.sort((a, b) => {
        if (a.isJoker) return 1;
        if (b.isJoker) return -1;
        const colorDiff = (colorOrder[a.color] || 0) - (colorOrder[b.color] || 0);
        if (colorDiff !== 0) return colorDiff;
        return a.value - b.value;
      });
    }
  }

  /**
   * 보드에 새 빈 세트 생성
   */
  createEmptySetOnBoard(): number {
    this.board.push([]);
    return this.board.length - 1;
  }

  addLog(msg: string): void {
    this.logs.unshift(`[${new Date().toLocaleTimeString()}] ${msg}`);
    if (this.logs.length > 50) this.logs.pop();
  }
}
