# BrasilCraft — projeto completo + compilação automática do APK

Este repositório contém o código-fonte do jogo, os recursos públicos, o servidor multiplayer e o projeto Android. As pastas geradas (`dist/` e os arquivos Android já empacotados) foram retiradas para evitar duplicação: o GitHub Actions recompila tudo a partir de `src/` a cada build.

## Subir pelo celular e gerar o APK

1. Crie um repositório no GitHub.
2. Envie **todo o conteúdo deste ZIP**, mantendo a pasta oculta `.github/workflows/` e a pasta `android/`. Não envie apenas `index.html`.
3. Abra a aba **Actions** do repositório.
4. Selecione **Build BrasilCraft Android APK** e toque em **Run workflow** (ou aguarde o build iniciado pelo envio).
5. Quando terminar com sucesso, abra a execução e baixe o artefato **BrasilCraft-APK**. Dentro dele estará `app-debug.apk`.

## O que o processo compila

- `src/`: código React/TypeScript e motor do jogo.
- `public/`: imagens e recursos estáticos.
- `dist/`: é recriada automaticamente com `npm run build`.
- `android/`: recebe os arquivos compilados e gera o APK Android.

## Servidor multiplayer

O APK empacota o cliente do jogo. Para multiplayer online, o servidor `server.ts` também precisa ser publicado em um serviço que suporte Node.js e WebSocket. Configure a URL do servidor no próprio jogo conforme a opção de conexão disponível.

## Observações

- O APK gerado pelo fluxo é de depuração (`app-debug.apk`), adequado para teste/instalação manual. Para publicar na Play Store é necessário gerar uma versão assinada.
- Um endereço de site não vira APK sozinho: este repositório compila o aplicativo Android com os arquivos do jogo dentro dele.
- Não coloque chaves privadas ou senhas no repositório. Use os Secrets do GitHub/serviço de hospedagem quando necessário.
