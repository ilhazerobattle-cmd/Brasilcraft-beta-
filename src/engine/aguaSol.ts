import * as THREE from 'three';

// ---------------------------------------------------------------------
// Água com raio de sol (pedido do Gilberto): o sol reflete e cintila
// na superfície (rio, lago, mar, açude, fosso, cachoeira), dourado no
// pôr do sol, some de noite e na chuva forte; mergulhando, feixes de
// luz atravessam a água e a luz dança no fundo (cáusticas).
//
// Leve para o Moto G9: nenhum passe extra de renderização. É um
// pedacinho de shader injetado nos materiais que já existem (água e
// blocos opacos) + um punhado de planos aditivos para os feixes,
// visíveis só com a cabeça embaixo d'água. Na qualidade Leve / Modo
// de Otimização o brilho fica simples, as cáusticas enfraquecem e os
// feixes somem — a água continua clara e bonita, nunca feia.
// ---------------------------------------------------------------------

export interface UniformesAguaSol {
  uTempoAgua: { value: number };
  uSolDirAgua: { value: THREE.Vector3 };
  uSolCorAgua: { value: THREE.Color };
  /** 0 = noite/chuva forte (sem brilho), 1 = sol forte de dia. */
  uSolForcaAgua: { value: number };
  /** 0 = Leve (simples), 1 = normal/alto (cintilação + cáusticas). */
  uQualidadeAgua: { value: number };
  /** Cáusticas no fundo: 0 desligado (longe da água/caverna seca). */
  uCausticaForca: { value: number };
  uNivelAguaSol: { value: number };
}

export function criarUniformesAguaSol(nivelAgua: number): UniformesAguaSol {
  return {
    uTempoAgua: { value: 0 },
    uSolDirAgua: { value: new THREE.Vector3(0.4, 0.85, 0.2).normalize() },
    uSolCorAgua: { value: new THREE.Color(0xfff3d6) },
    uSolForcaAgua: { value: 0 },
    uQualidadeAgua: { value: 1 },
    uCausticaForca: { value: 0 },
    uNivelAguaSol: { value: nivelAgua },
  };
}

const VERT_COMUM = /* glsl */ `
  varying vec3 vAguaWorld;
  varying vec3 vAguaNormalW;
`;

const FRAG_COMUM = /* glsl */ `
  varying vec3 vAguaWorld;
  varying vec3 vAguaNormalW;
  uniform float uTempoAgua;
  uniform vec3 uSolDirAgua;
  uniform vec3 uSolCorAgua;
  uniform float uSolForcaAgua;
  uniform float uQualidadeAgua;
  uniform float uCausticaForca;
  uniform float uNivelAguaSol;

  float aguaHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  // Luz dançando no fundo: interferência de ondinhas em duas escalas,
  // virando aquela rede clarinha de piscina/rio raso. Barato: alguns
  // senos por pixel, e só roda no fundo perto da água (ver o portão
  // em aplicarCausticasNoFundo).
  float aguaCaustica(vec2 p, float t) {
    vec2 q = p * 1.35;
    float a = sin(q.x * 2.3 + t * 1.25 + sin(q.y * 1.9 - t * 0.9) * 1.6);
    float b = sin(q.y * 2.7 - t * 1.05 + sin(q.x * 2.1 + t * 0.8) * 1.6);
    float c = sin((q.x + q.y) * 1.6 + t * 0.7 + sin(q.x * 3.1 - t * 1.4));
    float rede = pow(clamp(1.0 - abs(a + b + c) * 0.34, 0.0, 1.0), 3.0);
    if (uQualidadeAgua > 0.5) {
      vec2 r = p * 2.9 + 7.3;
      float d = sin(r.x * 2.0 - t * 1.6 + sin(r.y * 2.4 + t) * 1.4);
      float e = sin(r.y * 2.2 + t * 1.3 + sin(r.x * 1.8 - t * 1.1) * 1.4);
      rede += pow(clamp(1.0 - abs(d + e) * 0.5, 0.0, 1.0), 4.0) * 0.55;
    }
    return rede;
  }
`;

function injetarVaryings(shader: { vertexShader: string; fragmentShader: string }) {
  shader.vertexShader = VERT_COMUM + shader.vertexShader
    .replace(
      '#include <beginnormal_vertex>',
      `#include <beginnormal_vertex>
       vAguaNormalW = normalize(mat3(modelMatrix) * objectNormal);`,
    )
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vAguaWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
    );
  shader.fragmentShader = FRAG_COMUM + shader.fragmentShader;
}

/**
 * Brilho do sol na água: reflexo especular nas ondinhas (acompanha a
 * posição do sol e da câmera), cintilação de pontinhos de luz e um
 * véu clarinho de céu quando se olha a superfície de raspão (fresnel).
 * Vale para a água calma e para a escorrendo/cachoeira (mais fraco
 * nas paredes da cascata). A transparência continua a mesma.
 */
export function aplicarBrilhoSolNaAgua(
  material: THREE.MeshLambertMaterial,
  uniformes: UniformesAguaSol,
  chave: string,
) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniformes);
    injetarVaryings(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      {
        float forcaSol = uSolForcaAgua;
        if (forcaSol > 0.003) {
          vec3 vista = normalize(cameraPosition - vAguaWorld);
          float topo = smoothstep(0.35, 0.85, vAguaNormalW.y);
          // Ondinhas: entorta a normal da superfície com o tempo,
          // para o reflexo quebrar e cintilar igual água de verdade.
          vec2 p = vAguaWorld.xz;
          float t = uTempoAgua;
          vec2 entorta = vec2(
            sin(p.x * 2.6 + t * 1.7) + sin((p.x + p.y) * 1.7 - t * 1.15),
            cos(p.y * 2.9 - t * 1.45) + cos((p.y - p.x) * 1.9 + t * 1.0)
          );
          if (uQualidadeAgua > 0.5) {
            entorta += 0.55 * vec2(
              sin(p.x * 6.3 - t * 2.6 + p.y * 3.1),
              cos(p.y * 5.7 + t * 2.2 - p.x * 2.7)
            );
          }
          vec3 normalAgua = normalize(vAguaNormalW + vec3(entorta.x, 0.0, entorta.y) * 0.055 * max(topo, 0.35));
          vec3 reflexo = reflect(-normalize(uSolDirAgua), normalAgua);
          float alinhamento = max(dot(reflexo, vista), 0.0);
          // Reflexo principal do sol + halo largo dourado ao redor.
          float brilho = pow(alinhamento, 90.0) * 2.3 + pow(alinhamento, 10.0) * 0.24;
          // Cintilação: pontinhos que acendem e apagam nas ondinhas,
          // só perto da direção do reflexo (o caminho de luz do sol).
          if (uQualidadeAgua > 0.5) {
            vec2 celula = floor(p * 3.4 + vec2(t * 0.7, -t * 0.45));
            float pisca = step(0.90, aguaHash(celula))
              * (0.55 + 0.45 * sin(t * 6.0 + aguaHash(celula + 19.7) * 40.0));
            brilho += pisca * pow(alinhamento, 5.0) * 1.5;
          }
          float pesoFace = mix(0.4, 1.0, topo);
          totalEmissiveRadiance += uSolCorAgua * brilho * forcaSol * pesoFace;
          // Céu refletido de raspão: clareia a superfície sem turvar.
          float fresnel = pow(1.0 - max(dot(vista, normalAgua), 0.0), 3.0);
          totalEmissiveRadiance += mix(vec3(0.45, 0.62, 0.82), uSolCorAgua, 0.35)
            * fresnel * 0.22 * forcaSol * topo;
        }
      }`,
    );
  };
  material.customProgramCacheKey = () => `agua-sol-${chave}`;
}

/**
 * Cáusticas: desenho de luz dançando no fundo da água (areia, pedra,
 * terra do leito). Só em face virada para cima, abaixo da superfície
 * e perto da câmera; o motor desliga (uCausticaForca = 0) quando o
 * jogador está longe da água, para caverna seca não ganhar luz falsa.
 */
export function aplicarCausticasNoFundo(
  material: THREE.MeshLambertMaterial,
  uniformes: UniformesAguaSol,
) {
  // Compoe com o patch que ja estiver no material (repeticao de
  // tile do greedy meshing, textures.ts) em vez de apagar ele.
  const patchAnterior = material.onBeforeCompile;
  const chaveAnterior = material.customProgramCacheKey?.() ?? '';
  material.onBeforeCompile = (shader, renderer) => {
    patchAnterior?.call(material, shader, renderer);
    Object.assign(shader.uniforms, uniformes);
    injetarVaryings(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      {
        float forcaCaustica = uCausticaForca * uSolForcaAgua;
        float profundidade = uNivelAguaSol - vAguaWorld.y;
        if (forcaCaustica > 0.003 && vAguaNormalW.y > 0.55
            && profundidade > 0.25 && profundidade < 10.0) {
          float distCamera = distance(cameraPosition, vAguaWorld);
          float perto = 1.0 - smoothstep(18.0, 42.0, distCamera);
          if (perto > 0.01) {
            // Fundo raso brilha mais; fundo fundo, a luz chega fraquinha.
            float raso = clamp(1.15 - profundidade * 0.11, 0.25, 1.0);
            float luz = aguaCaustica(vAguaWorld.xz, uTempoAgua);
            totalEmissiveRadiance += uSolCorAgua * luz * 0.52
              * forcaCaustica * perto * raso;
          }
        }
      }`,
    );
  };
  material.customProgramCacheKey = () => `fundo-causticas-sol+${chaveAnterior}`;
}

/**
 * Feixes de luz dentro da água (raios do sol atravessando a
 * superfície): planos aditivos bem levinhos, inclinados na direção
 * do sol, ao redor do jogador. Só aparecem com a cabeça submersa e
 * somem na qualidade Leve. Nada de pós-processamento.
 */
export class RaiosSolDentroDaAgua {
  readonly group = new THREE.Group();
  private feixes: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; dx: number; dz: number; largura: number; fase: number }[] = [];
  private forcaAtual = 0;

  constructor() {
    // Textura do feixe: centro claro, bordas e pontas sumindo.
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(64, 128);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 64; x++) {
        const u = Math.abs(x / 63 - 0.5) * 2;
        const v = y / 127;
        const lado = Math.pow(Math.max(0, 1 - u), 2.2);
        const ponta = Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.5)
          * Math.pow(1 - v, 0.65);
        const a = Math.round(255 * lado * ponta);
        const i = (y * 64 + x) * 4;
        img.data[i] = 255; img.data[i + 1] = 246; img.data[i + 2] = 214;
        img.data[i + 3] = a;
      }
    }
    ctx.putImageData(img, 0, 0);
    const textura = new THREE.CanvasTexture(canvas);
    const geo = new THREE.PlaneGeometry(1, 1);
    // Posições fixas (determinísticas) ao redor do jogador.
    let semente = 1234567;
    const aleatorio = () => {
      semente = (semente * 1103515245 + 12345) % 2147483648;
      return semente / 2147483648;
    };
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: textura,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 4;
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.feixes.push({
        mesh,
        mat,
        dx: (aleatorio() - 0.5) * 30,
        dz: (aleatorio() - 0.5) * 30,
        largura: 1.1 + aleatorio() * 2.2,
        fase: aleatorio() * Math.PI * 2,
      });
    }
    this.group.visible = false;
  }

  /**
   * @param ativo cabeça submersa e qualidade normal/alta
   * @param forcaSol 0..1 (noite/chuva forte apaga os feixes)
   * @param superficieY altura da superfície da água sobre o jogador
   */
  atualizar(
    dt: number,
    tempo: number,
    ativo: boolean,
    forcaSol: number,
    corSol: THREE.Color,
    dirSol: THREE.Vector3,
    cameraPos: THREE.Vector3,
    superficieY: number,
  ) {
    const alvo = ativo ? Math.min(1, forcaSol) : 0;
    this.forcaAtual = THREE.MathUtils.damp(this.forcaAtual, alvo, 3.2, Math.max(dt, 0.001));
    if (this.forcaAtual < 0.01) {
      this.group.visible = false;
      return;
    }
    this.group.visible = true;
    // Direção que a luz viaja (do sol para dentro da água, entortada
    // um pouco para a vertical, igual refração de verdade).
    const viagem = dirSol.clone().multiplyScalar(-1);
    viagem.x *= 0.55;
    viagem.z *= 0.55;
    viagem.y = -Math.max(0.45, Math.abs(viagem.y));
    viagem.normalize();
    const comprimento = 11;
    // Grade presa no mundo (passo de 4) para os feixes não nadarem
    // junto com a câmera: eles ficam no lugar e o jogador passa.
    const baseX = Math.round(cameraPos.x / 4) * 4;
    const baseZ = Math.round(cameraPos.z / 4) * 4;
    const eixoY = viagem.clone().multiplyScalar(-1); // plano: +Y para o sol
    for (const f of this.feixes) {
      const topoX = baseX + f.dx;
      const topoZ = baseZ + f.dz;
      const centro = new THREE.Vector3(topoX, superficieY, topoZ)
        .addScaledVector(viagem, comprimento * 0.5);
      // Largura do feixe de frente para a câmera (billboard parcial:
      // gira só em volta do eixo do próprio feixe).
      const paraCamera = cameraPos.clone().sub(centro);
      const eixoX = new THREE.Vector3().crossVectors(eixoY, paraCamera);
      if (eixoX.lengthSq() < 0.0001) eixoX.set(1, 0, 0);
      eixoX.normalize();
      const eixoZ = new THREE.Vector3().crossVectors(eixoX, eixoY).normalize();
      const matriz = new THREE.Matrix4().makeBasis(eixoX, eixoY, eixoZ);
      f.mesh.quaternion.setFromRotationMatrix(matriz);
      f.mesh.position.copy(centro);
      f.mesh.scale.set(f.largura, comprimento, 1);
      const dist = Math.hypot(topoX - cameraPos.x, topoZ - cameraPos.z);
      const longe = THREE.MathUtils.clamp(1 - dist / 26, 0, 1);
      const respira = 0.72 + 0.28 * Math.sin(tempo * 0.9 + f.fase);
      f.mat.opacity = 0.42 * this.forcaAtual * longe * respira;
      f.mat.color.copy(corSol);
    }
  }
}
