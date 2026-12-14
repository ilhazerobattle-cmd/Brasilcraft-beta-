// Monta a URL WebSocket do servidor do jogo a partir da configuração do jogador.
// Usado pelo mundo online e pela sala (lobby), que ficam no mesmo servidor.

export function buildServerWsUrl(custom: string): string {
  const trimmed = custom.trim();
  if (trimmed) {
    let cleaned = trimmed.replace(/\/+$/, '');
    if (cleaned.startsWith('http://')) {
      cleaned = 'ws://' + cleaned.slice('http://'.length);
    } else if (cleaned.startsWith('https://')) {
      cleaned = 'wss://' + cleaned.slice('https://'.length);
    } else if (!cleaned.startsWith('ws://') && !cleaned.startsWith('wss://')) {
      const useTls = !/^(localhost|127\.0\.0\.1|10\.|192\.168\.|172\.)/i.test(cleaned) && !cleaned.includes(':3000');
      cleaned = `${useTls ? 'wss://' : 'ws://'}${cleaned}`;
    }
    return cleaned.endsWith('/ws') ? cleaned : `${cleaned}/ws`;
  }

  // APK/emulador (file:// ou localhost do Capacitor): servidor oficial.
  const hostLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(window.location.host || '');
  if (window.location.protocol.startsWith('http') && window.location.host && !hostLocal) {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }

  // Servidor oficial do Gilberto no Render (mundo online + salas + nicks).
  return 'wss://brasilcraft-beta.onrender.com/ws';
}

/** Mesma base do servidor, mas no caminho da sala (/lobby). */
export function buildLobbyWsUrl(custom: string): string {
  return buildServerWsUrl(custom).replace(/\/ws$/, '/lobby');
}
