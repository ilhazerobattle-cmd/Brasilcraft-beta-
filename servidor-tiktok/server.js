// Servidor de eventos da live do TikTok do Gilberto (@iibertox) — v2.
//
// Conecta na live pelo @ PÚBLICO (sem senha, sem login) com a biblioteca
// não-oficial "tiktok-live-connector" e repassa os eventos pro aplicativo
// via SSE. O aplicativo aplica as regras editáveis e manda os mobs pro
// Minecraft pela ponte /connect.
//
// Eventos: curtida | presente | compartilhamento | republicar | comentario
//   data: {"tipo":"presente","nome":"Ana","quantidade":1,"presente":"Coxinha"}
//
// Endpoints:
//   GET /saude   -> estado (conectado? último erro? últimos eventos crus)
//   GET /eventos -> SSE pro aplicativo
//   GET /teste?tipo=curtida&nome=Ana&quantidade=2 -> evento de teste
//
// Variáveis: PORT, TIKTOK_USER (padrão iibertox), MODO_TESTE=1
//
// Correções da v2 (auditoria 18/12): a v1 nunca foi publicada (por isso a
// live real nunca funcionou) e o filtro de presente em sequência (streak)
// estava quebrado nos campos da biblioteca atual — presente repetiria
// várias vezes. Também entraram compartilhamento e republicar.

import http from 'node:http';

const PORT = process.env.PORT || 3000;
const TIKTOK_USER = (process.env.TIKTOK_USER || 'iibertox').replace(/^@/, '');
const MODO_TESTE = process.env.MODO_TESTE === '1';
const TIPOS = ['curtida', 'presente', 'compartilhamento', 'republicar', 'comentario'];

const clientes = new Set();
let tiktokConectado = false;
let ultimoErro = '';
let conectadoDesde = null;
const ultimosEventos = [];

function registrarDebug(resumo) {
  ultimosEventos.unshift({ quando: new Date().toISOString(), ...resumo });
  while (ultimosEventos.length > 20) ultimosEventos.pop();
}

function broadcast(evento) {
  const linha = `data: ${JSON.stringify(evento)}\n\n`;
  for (const res of clientes) {
    try { res.write(linha); } catch { clientes.delete(res); }
  }
  console.log('[evento]', JSON.stringify(evento), '| clientes:', clientes.size);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  res.setHeader('Access-Control-Allow-Origin', '*');

  if (url.pathname === '/saude' || url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: true,
      servico: 'live-tiktok-eventos-v2',
      usuario: '@' + TIKTOK_USER,
      modoTeste: MODO_TESTE,
      tiktokConectado,
      conectadoDesde,
      ultimoErro,
      clientes: clientes.size,
      ultimosEventos,
    }));
    return;
  }

  if (url.pathname === '/eventos') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write(': conectado no servidor de eventos do Live TikTok v2\n\n');
    clientes.add(res);
    const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch {} }, 25000);
    req.on('close', () => { clearInterval(ping); clientes.delete(res); });
    return;
  }

  if (url.pathname === '/teste') {
    const tipo = url.searchParams.get('tipo') || 'curtida';
    const nome = url.searchParams.get('nome') || 'Teste';
    const quantidade = Math.max(1, parseInt(url.searchParams.get('quantidade') || '1', 10) || 1);
    const presente = url.searchParams.get('presente') || '';
    if (!TIPOS.includes(tipo)) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, erro: 'tipo tem que ser ' + TIPOS.join(', ') }));
      return;
    }
    broadcast({ tipo, nome, quantidade, presente });
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, enviado: { tipo, nome, quantidade, presente } }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: false, erro: 'rota nao existe: /saude /eventos /teste' }));
});

server.listen(PORT, () => {
  console.log(`Servidor de eventos v2 ouvindo na porta ${PORT} (@${TIKTOK_USER})`);
  if (MODO_TESTE) console.log('MODO_TESTE=1: sem conectar no TikTok, use /teste.');
});

// ---------- ligação com a live do TikTok (só pelo @, sem senha) ----------

function nomeDe(data) {
  return data?.user?.uniqueId || data?.user?.nickname
    || data?.uniqueId || data?.nickname || 'Alguém da live';
}

let tentando = false;
async function conectarTikTok() {
  if (MODO_TESTE || tentando) return;
  tentando = true;
  let TikTokLiveConnection, WebcastEvent;
  try {
    ({ TikTokLiveConnection, WebcastEvent } = await import('tiktok-live-connector'));
  } catch (e) {
    ultimoErro = 'biblioteca tiktok-live-connector nao instalada (rode npm install)';
    console.error(ultimoErro, e.message);
    tentando = false;
    return;
  }

  const conexao = new TikTokLiveConnection(TIKTOK_USER);
  let reagendado = false;
  const reagendar = (motivo) => {
    if (reagendado) return;
    reagendado = true;
    tiktokConectado = false;
    conectadoDesde = null;
    tentando = false;
    console.log(motivo, 'Tentando de novo em 30s...');
    setTimeout(conectarTikTok, 30000);
  };

  conexao.on(WebcastEvent.CHAT, (data) => {
    broadcast({ tipo: 'comentario', nome: nomeDe(data), quantidade: 1, presente: '' });
  });

  conexao.on(WebcastEvent.LIKE, (data) => {
    const q = Math.max(1, parseInt(data?.count ?? data?.likeCount ?? 1, 10) || 1);
    broadcast({ tipo: 'curtida', nome: nomeDe(data), quantidade: q, presente: '' });
  });

  conexao.on(WebcastEvent.GIFT, (data) => {
    const tipoPresente = data?.gift?.type ?? data?.giftDetails?.giftType ?? data?.giftType;
    const fimStreak = data?.repeatEnd === 1 || data?.repeatEnd === true;
    if (tipoPresente === 1 && !fimStreak) return;
    const nomePresente = data?.gift?.name || data?.giftDetails?.giftName
      || data?.giftName || '';
    const q = Math.max(1, parseInt(data?.repeatCount ?? 1, 10) || 1);
    registrarDebug({ evento: 'gift', presente: nomePresente, id: String(data?.giftId ?? ''), q });
    broadcast({ tipo: 'presente', nome: nomeDe(data), quantidade: q, presente: nomePresente });
  });

  conexao.on(WebcastEvent.SHARE, (data) => {
    registrarDebug({ evento: 'share', action: data?.action || '', shareType: data?.shareType || '' });
    broadcast({ tipo: 'compartilhamento', nome: nomeDe(data), quantidade: 1, presente: '' });
  });

  // Republicar: sem evento oficial garantido na live; quando vem, é ação
  // social. O cru fica em /saude pra calibrar na primeira live real.
  // Se não vier, a regra não dispara — nunca fingimos o evento.
  conexao.on(WebcastEvent.SOCIAL, (data) => {
    const acao = String(data?.action || data?.shareType || '').toLowerCase();
    registrarDebug({ evento: 'social', action: acao, shareType: data?.shareType || '' });
    if (acao.includes('repost') || acao.includes('republic')) {
      broadcast({ tipo: 'republicar', nome: nomeDe(data), quantidade: 1, presente: '' });
    }
  });

  conexao.on(WebcastEvent.DISCONNECTED, () => reagendar('Live desconectou.'));
  conexao.on(WebcastEvent.ERROR, (e) => {
    ultimoErro = String(e?.message || e?.info || e);
    console.error('Erro da biblioteca:', ultimoErro);
  });

  try {
    const estado = await conexao.connect();
    tiktokConectado = true;
    conectadoDesde = new Date().toISOString();
    ultimoErro = '';
    tentando = false;
    console.log(`Conectado na live de @${TIKTOK_USER} (sala ${estado?.roomId ?? '?'}).`);
  } catch (e) {
    ultimoErro = String(e?.message || e);
    console.error('Nao conectou na live (ela esta aberta?):', ultimoErro);
    reagendar('Live fechada ou indisponível.');
  }
}

conectarTikTok();
