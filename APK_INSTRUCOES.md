# BrasilCraft — Pacote Completo (App, Servidor & Projeto APK)

Este ZIP inclui **todos os arquivos do jogo** prontos para rodar localmente, hospedar em servidor Node.js ou compilar diretamente em **APK Android**.

## Estrutura Incluída
- `src/` — Todo o código-fonte do jogo (motor 3D, física, áudio, biomas, veículos, navios naufragados, fornalha, combate, HUD)
- `public/` — Imagens e recursos estáticos
- `dist/` — Jogo já compilado e pronto para produção (`vite build`)
- `android/` — Projeto Android completo pronto para gerar `.apk`, já com `dist/` copiado em `android/app/src/main/assets/public/`
- `server.ts`, `package.json`, `index.html`, `tsconfig.json`, `vite.config.ts`, `capacitor.config.json`

---

## Opção 1: Gerar o APK no Android Studio (Mais Rápido)
1. Extraia o ZIP em uma pasta do seu computador.
2. Abra o **Android Studio** -> **Open** -> selecione a pasta **`android/`** dentro do projeto extraído.
3. Aguarde a sincronização automática do Gradle.
4. Clique em **Build -> Build Bundle(s) / APK(s) -> Build APK(s)**.
5. Ao concluir, clique em **locate** para pegar o arquivo `app-debug.apk` (ou use **Generate Signed Bundle / APK** para versão de publicação).

> Dica: Se você modificar o código em `src/`, rode `npm run build` e copie o conteúdo da pasta `dist/` para `android/app/src/main/assets/public/` antes de compilar o APK novamente.

---

## Opção 2: Rodar Servidor Web + Multiplayer Local/Online
1. Instale o Node.js 20+.
2. Na pasta raiz do projeto extraído, execute:
   ```bash
   npm install
   npm run build
   NODE_ENV=production npm start
   ```
3. Acesse `http://localhost:3000` (ou use o IP da máquina na rede Wi-Fi para jogar multiplayer com amigos).
