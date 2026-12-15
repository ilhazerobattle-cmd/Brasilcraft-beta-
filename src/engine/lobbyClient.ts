// Cliente das salas (lobby). Protocolo do servidor em lobby-server.ts.

export interface LobbyPlayer {
  playerId: string;
  name: string;
  owner: boolean;
}

export interface LobbyGame {
  gameId: string;
  gameCode: string;
  hostId: string;
  started: boolean;
  ended: boolean;
  players: LobbyPlayer[];
}

export interface LobbyUpdate {
  game: LobbyGame;
  you?: string;
}

export interface LobbyHandlers {
  onUpdate: (update: LobbyUpdate) => void;
  onError: (message: string) => void;
  onStatus: (connected: boolean) => void;
}

export class LobbyClient {
  private ws: WebSocket | null = null;
  private closedByUser = false;
  private retryTimer: number | null = null;

  constructor(
    private url: string,
    private handlers: LobbyHandlers,
  ) {}

  connect() {
    this.closedByUser = false;
    try {
      this.ws = new WebSocket(this.url);
    } catch {
      this.handlers.onError('Não foi possível conectar ao servidor.');
      return;
    }
    this.ws.onopen = () => this.handlers.onStatus(true);
    this.ws.onclose = () => {
      this.handlers.onStatus(false);
      if (!this.closedByUser) {
        this.retryTimer = window.setTimeout(() => this.connect(), 3000);
      }
    };
    this.ws.onmessage = (ev) => {
      let msg: any;
      try {
        msg = JSON.parse(String(ev.data));
      } catch {
        return;
      }
      if (msg.type === 'update') this.handlers.onUpdate({ game: msg.game, you: msg.you });
      else if (msg.type === 'error') this.handlers.onError(String(msg.message || 'Erro na sala.'));
    };
  }

  send(payload: Record<string, unknown>) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    } else {
      this.handlers.onError('Sem conexão com o servidor no momento.');
    }
  }

  close() {
    this.closedByUser = true;
    if (this.retryTimer !== null) window.clearTimeout(this.retryTimer);
    this.ws?.close();
    this.ws = null;
  }
}

/** Pede a trava do nick ao servidor. Abre uma conexão, espera a resposta e fecha.
 *  Senha do nick (15/12): nick novo exige criar senha; nick que já tem
 *  senha pede a senha pra entrar (outro aparelho inclusive). A senha vai
 *  só nesta conexão com o servidor, que guarda só o hash com sal. */
export function claimNick(
  url: string,
  token: string,
  nick: string,
  ownerKey?: string,
  senha?: string,
): Promise<{ nick: string; owner: boolean; temSenha: boolean }> {
  return new Promise((resolve, reject) => {
    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      reject(new Error('Não foi possível conectar ao servidor.'));
      return;
    }
    const timer = window.setTimeout(() => {
      ws.close();
      reject(new Error('O servidor não respondeu. Tente de novo.'));
    }, 8000);
    ws.onopen = () => ws.send(JSON.stringify({
      type: 'claim', token, nick, ownerKey: ownerKey || '', senha: senha || '',
    }));
    ws.onmessage = (ev) => {
      let msg: any;
      try {
        msg = JSON.parse(String(ev.data));
      } catch {
        return;
      }
      if (msg.type === 'claimed') {
        window.clearTimeout(timer);
        ws.close();
        resolve({ nick: String(msg.nick), owner: Boolean(msg.owner), temSenha: Boolean(msg.temSenha) });
      } else if (msg.type === 'claim-error') {
        window.clearTimeout(timer);
        ws.close();
        const err = new Error(String(msg.message || 'Não foi possível travar o nick.')) as Error & { code?: string };
        err.code = typeof msg.code === 'string' ? msg.code : undefined;
        reject(err);
      }
    };
    ws.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('Sem conexão com o servidor no momento.'));
    };
  });
}

/** Dono reseta a senha de um jogador (Painel do Dono): apaga a senha e
 *  solta o aparelho, pra pessoa criar senha nova na próxima entrada.
 *  Exige a chave do dono (OWNER_KEY do servidor). */
export function resetarSenhaNick(
  url: string,
  ownerKey: string,
  nickAlvo: string,
): Promise<{ nick: string }> {
  return new Promise((resolve, reject) => {
    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      reject(new Error('Não foi possível conectar ao servidor.'));
      return;
    }
    const timer = window.setTimeout(() => {
      ws.close();
      reject(new Error('O servidor não respondeu. Tente de novo.'));
    }, 8000);
    ws.onopen = () => ws.send(JSON.stringify({
      type: 'reset-senha', ownerKey: ownerKey || '', nick: nickAlvo,
    }));
    ws.onmessage = (ev) => {
      let msg: any;
      try {
        msg = JSON.parse(String(ev.data));
      } catch {
        return;
      }
      if (msg.type === 'reset-ok') {
        window.clearTimeout(timer);
        ws.close();
        resolve({ nick: String(msg.nick) });
      } else if (msg.type === 'claim-error') {
        window.clearTimeout(timer);
        ws.close();
        reject(new Error(String(msg.message || 'Não foi possível resetar a senha.')));
      }
    };
    ws.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('Sem conexão com o servidor no momento.'));
    };
  });
}
