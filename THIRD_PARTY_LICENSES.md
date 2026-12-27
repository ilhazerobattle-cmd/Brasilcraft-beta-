# Licenças de terceiros

## Sistema de salas (lobby)

Parte da lógica de salas (`lobby-server.ts`) foi adaptada do projeto
**websocket-game-lobby**, de Scott Doxey:
https://github.com/neogeek/websocket-game-lobby

```
The MIT License (MIT)

Copyright (c) 2022 Scott Doxey

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Texturas de água e lava animadas

As texturas animadas de água (fonte e escorrendo) e lava (fonte)
vêm do **Minetest Game** (Luanti), repositório oficial:
https://github.com/luanti-org/minetest_game

- `default_water_source_animated.png` e
  `default_water_flowing_animated.png` — RealBadAngel
- `default_lava_source_animated.png` e
  `default_lava_flowing_animated.png` — BlockMen

Licença das mídias do Minetest Game: **CC BY-SA 3.0**
(https://creativecommons.org/licenses/by-sa/3.0/), conforme
`mods/default/license.txt` do projeto. Mudanças feitas no
Brasilcraft: arquivos embutidos em base64 em
`src/engine/aguaLavaTexturas.ts`, animados por quadros 16x16 e,
no pacote de textura Oceano Tropical, a água é recolorida para
turquesa claro (obra derivada sob a mesma licença CC BY-SA 3.0).
Não são as texturas oficiais do Minecraft/Mojang.

## Kit Fauna Ameaçada Low Poly (animais da Floresta Tropical Profunda)

Modelos 3D de animais brasileiros ameaçados do Kit Fauna Ameaçada
Low Poly (https://kkyqr.itch.io/threatened-brazilian-fauna-low-poly-kit),
licença CC0 1.0 (domínio público). Só 10 espécies entram no jogo
(onça-pintada, mico-leão-dourado, anta, arara-azul-de-lear,
gavião-real, preguiça-de-coleira, macaco-aranha, tamanduá-bandeira,
queixada e jararacuçu), na escala real do catálogo do kit.
