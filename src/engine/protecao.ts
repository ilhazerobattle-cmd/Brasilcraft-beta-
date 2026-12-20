// Protecao de codigo (20/12, pedido do Gilberto): copia do jogo
// hospedada em endereco estranho nao abre. Vale no aparelho (file:),
// no .exe (file:), no teste local e nos enderecos oficiais dele.
// Nao e 100% (codigo no aparelho sempre pode ser estudado), mas
// bloqueia a copia roubada republicada em outro site.
const OFICIAIS = new Set([
  'brasilcraft-servidor.onrender.com',
  'brasilcraft-beta.onrender.com',
  'localhost',
  '127.0.0.1',
]);
export function copiaAutorizada(): boolean {
  try {
    const {protocol, hostname} = window.location;
    if (protocol === 'file:' || hostname === '') return true;
    return OFICIAIS.has(hostname.toLowerCase());
  } catch {
    return true; // sem location legivel, nao quebra o jogo legitimo
  }
}
export function bloquearCopia(): void {
  document.body.innerHTML =
    '<div style="position:fixed;inset:0;background:#101820;color:#fff;' +
    'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
    'font-family:sans-serif;text-align:center;padding:24px;gap:12px">' +
    '<div style="font-size:28px;font-weight:800">BrasilCraft</div>' +
    '<div>Esta copia nao e oficial e foi bloqueada.</div>' +
    '<div style="opacity:.75">Jogue a versao oficial do IIBERTOX.</div></div>';
}
