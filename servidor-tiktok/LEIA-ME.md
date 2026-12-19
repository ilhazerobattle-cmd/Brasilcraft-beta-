# Servidor da Live TikTok do Brasilcraft (só do dono)

Lê a live do TikTok do **@iibertox** só pelo nick público, **sem senha**,
e manda presente/curtida/comentário/compartilhamento pro jogo.
O TikTok não tem API oficial pra isso: usa a biblioteca não-oficial
`tiktok-live-connector`. Risco de ban baixo, **não zero**.

## Passo do Gilberto (uma vez só, no Render)
1. Render → **New → Web Service**
2. Conecta o repositório **Brasilcraft-beta-**
3. **Root Directory:** `servidor-tiktok`
4. Build Command: `npm install` · Start Command: `npm start`
5. Environment: `TIKTOK_USER` = `iibertox`
6. Create Web Service e espera ficar **Live**
7. Copia o endereço que o Render mostrar (ex.:
   `https://live-tiktok-eventos.onrender.com`) e cola no jogo:
   **👑 Dono → Live TikTok → endereço do servidor → LIGAR**

Enquanto esse passo não for feito, a live real NÃO conecta —
só o botão TESTAR do painel funciona. Render grátis dorme sem
uso: a primeira conexão pode demorar ~1 minuto pra acordar.

Conferir: abrir `ENDEREÇO/saude` no navegador mostra se conectou
na live e os últimos eventos.
