import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Céu bonito do Brasilcraft — leve para celular (Moto G9):
// - Domo com degradê (shader simples, sem textura gigante): azul de dia,
//   laranja/rosa no nascer/pôr do sol, azul bem escuro de noite.
// - Sol redondo com brilho, se movendo pelo céu durante o dia.
// - Lua com craterinhas e estrelas cintilando de noite.
// - Nuvens quadradinhas estilo Minecraft, andando devagar.
// Tudo segue a câmera e usa o mesmo relógio do ciclo dia/noite do jogo
// (nascer do sol às 6h, pôr do sol às 18h — ver getTimeOfDay no worldEngine).

const RAIO_CEU = 380;

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function texturaBrilho(corCentro: string, corBorda: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, corCentro);
  g.addColorStop(0.35, corBorda);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function texturaLua(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);
  const g = ctx.createRadialGradient(50, 46, 8, 64, 64, 62);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.75, '#e8edf7');
  g.addColorStop(1, '#c3cbdd');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  // Craterinhas da lua
  const rnd = mulberry(20261211);
  ctx.fillStyle = 'rgba(148,163,184,0.55)';
  for (let i = 0; i < 14; i++) {
    const ang = rnd() * Math.PI * 2;
    const dist = rnd() * 42;
    const r = 3 + rnd() * 8;
    ctx.beginPath();
    ctx.arc(64 + Math.cos(ang) * dist, 64 + Math.sin(ang) * dist, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const _zenite = new THREE.Color();
const _horizonte = new THREE.Color();
const _tmp = new THREE.Color();
const _tmp2 = new THREE.Color();

// Paletas do céu (referência: degradê horizonte→zênite dos shaders voxel)
const DIA_ZENITE = new THREE.Color(0x3f8fe8); // azul bonito da foto do Gilberto
const DIA_HORIZONTE = new THREE.Color(0xc4e6ff);
const POR_ZENITE = new THREE.Color(0x4a4a8f);
const POR_HORIZONTE = new THREE.Color(0xf2a05c);
const POR_ROSA = new THREE.Color(0xe58aa8);
const NOITE_ZENITE = new THREE.Color(0x0a1430);
const NOITE_HORIZONTE = new THREE.Color(0x1b2f52);
const CHUVA_CINZA = new THREE.Color(0x8496ad);
const TESOURO_ZENITE = new THREE.Color(0x6398d8);
const TESOURO_HORIZONTE = new THREE.Color(0xffe3a3);
const SOMBRIA_ZENITE = new THREE.Color(0x0d0618);
const SOMBRIA_HORIZONTE = new THREE.Color(0x2a1545);

export class CeuBonito {
  public group = new THREE.Group();
  private domeMat: THREE.ShaderMaterial;
  private sol: THREE.Mesh;
  private solMat: THREE.MeshBasicMaterial;
  private solBrilho: THREE.Sprite;
  private solBrilhoMat: THREE.SpriteMaterial;
  private lua: THREE.Mesh;
  private luaMat: THREE.MeshBasicMaterial;
  private luaBrilho: THREE.Sprite;
  private luaBrilhoMat: THREE.SpriteMaterial;
  private estrelas: THREE.Points;
  private estrelasMat: THREE.PointsMaterial;
  private nuvens: { mesh: THREE.Group; baseX: number; z: number }[] = [];
  private estrelas2: THREE.Points;
  private estrelas2Mat: THREE.PointsMaterial;
  private nuvemMat: THREE.MeshBasicMaterial;
  private simplificado = false;
  private nuvensLigadas = true;

  /** Configuração de Renderização: nuvens ligadas/desligadas. */
  setNuvens(on: boolean) {
    this.nuvensLigadas = on;
    this.aplicarVisibilidadeCeu();
  }

  /**
   * Modo de Otimização / qualidade baixa: nuvens e estrelas CONTINUAM
   * aparecendo (pedido do Gilberto), só em menor quantidade — são bem
   * baratinhas (caixinhas + pontinhos), não pesam no Moto G9. Nuvem só
   * some se ele desligar nas Configurações; estrela só some na chuva.
   */
  setSimplificado(on: boolean) {
    this.simplificado = on;
    this.aplicarVisibilidadeCeu();
  }

  private aplicarVisibilidadeCeu() {
    this.nuvens.forEach((n, i) => {
      n.mesh.visible = this.nuvensLigadas && (!this.simplificado || i % 2 === 0);
    });
    const total = this.estrelas.geometry.getAttribute('position').count;
    this.estrelas.geometry.setDrawRange(0, this.simplificado ? Math.floor(total / 2) : total);
    const total2 = this.estrelas2.geometry.getAttribute('position').count;
    this.estrelas2.geometry.setDrawRange(0, this.simplificado ? Math.floor(total2 / 2) : total2);
  }
  private sunDir = new THREE.Vector3(0, 1, 0);

  constructor() {
    // Domo do céu com degradê + faixa do pôr do sol + halo do sol
    this.domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uZenite: { value: DIA_ZENITE.clone() },
        uHorizonte: { value: DIA_HORIZONTE.clone() },
        uSolDir: { value: new THREE.Vector3(0, 1, 0) },
        uPorDoSol: { value: 0 },
        uCorPor: { value: POR_HORIZONTE.clone() },
        uCorRosa: { value: POR_ROSA.clone() },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vDir;
        uniform vec3 uZenite;
        uniform vec3 uHorizonte;
        uniform vec3 uSolDir;
        uniform float uPorDoSol;
        uniform vec3 uCorPor;
        uniform vec3 uCorRosa;
        void main() {
          float h = smoothstep(-0.04, 0.55, vDir.y); // degrade mais longo e limpo
          vec3 col = mix(uHorizonte, uZenite, h);
          // Faixa laranja/rosa no horizonte, do lado onde o sol nasce/se põe
          vec2 dirXZ = normalize(vDir.xz + vec2(0.0001));
          vec2 solXZ = normalize(uSolDir.xz + vec2(0.0001));
          float lado = pow(max(dot(dirXZ, solXZ), 0.0), 2.5);
          float faixa = (1.0 - smoothstep(0.0, 0.34, abs(vDir.y))) * lado * uPorDoSol;
          col = mix(col, uCorPor, faixa * 0.85);
          col = mix(col, uCorRosa, faixa * smoothstep(0.08, 0.3, vDir.y) * 0.55);
          // Halo quentinho em volta do sol
          float d = max(dot(normalize(vDir), normalize(uSolDir)), 0.0);
          col += vec3(1.0, 0.82, 0.5) * pow(d, 42.0) * 0.45 * smoothstep(-0.12, 0.15, uSolDir.y);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RAIO_CEU, 24, 14), this.domeMat);
    dome.renderOrder = -10;
    dome.frustumCulled = false;
    this.group.add(dome);

    // Sol: disco redondo + brilho
    this.solMat = new THREE.MeshBasicMaterial({
      color: 0xfff3b0,
      transparent: true,
      fog: false,
      depthWrite: false,
    });
    this.sol = new THREE.Mesh(new THREE.CircleGeometry(26, 28), this.solMat);
    this.sol.renderOrder = -9;
    this.sol.frustumCulled = false;
    this.group.add(this.sol);
    this.solBrilhoMat = new THREE.SpriteMaterial({
      map: texturaBrilho('rgba(255,240,180,0.95)', 'rgba(255,190,90,0.38)'),
      transparent: true,
      fog: false,
      depthWrite: false,
    });
    this.solBrilho = new THREE.Sprite(this.solBrilhoMat);
    this.solBrilho.scale.setScalar(150);
    this.solBrilho.renderOrder = -9;
    this.solBrilho.frustumCulled = false;
    this.group.add(this.solBrilho);

    // Lua: disco com craterinhas + brilho clarinho
    this.luaMat = new THREE.MeshBasicMaterial({
      map: texturaLua(),
      transparent: true,
      fog: false,
      depthWrite: false,
    });
    this.lua = new THREE.Mesh(new THREE.CircleGeometry(18, 28), this.luaMat);
    this.lua.renderOrder = -9;
    this.lua.frustumCulled = false;
    this.group.add(this.lua);
    this.luaBrilhoMat = new THREE.SpriteMaterial({
      map: texturaBrilho('rgba(220,232,255,0.8)', 'rgba(160,190,255,0.25)'),
      transparent: true,
      fog: false,
      depthWrite: false,
    });
    this.luaBrilho = new THREE.Sprite(this.luaBrilhoMat);
    this.luaBrilho.scale.setScalar(84);
    this.luaBrilho.renderOrder = -9;
    this.luaBrilho.frustumCulled = false;
    this.group.add(this.luaBrilho);

    // Estrelas: pontinhos no domo, aparecem de noite
    const rnd = mulberry(987654);
    const N = 900;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const ang = rnd() * Math.PI * 2;
      const y = Math.pow(rnd(), 0.65); // mais estrelas no alto do céu
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      pos[i * 3] = Math.cos(ang) * r * 365;
      pos[i * 3 + 1] = y * 365 - 6;
      pos[i * 3 + 2] = Math.sin(ang) * r * 365;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.estrelasMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 2.3,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    this.estrelas = new THREE.Points(starGeo, this.estrelasMat);
    this.estrelas.renderOrder = -9;
    this.estrelas.frustumCulled = false;
    this.group.add(this.estrelas);
    // Segunda camada: estrelinhas menores e mais fraquinhas, cintilando
    // fora de fase com a primeira — céu de noite bem cheio e vivo.
    const N2 = 700;
    const pos2 = new Float32Array(N2 * 3);
    for (let i = 0; i < N2; i++) {
      const ang = rnd() * Math.PI * 2;
      const y = Math.pow(rnd(), 0.6);
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      pos2[i * 3] = Math.cos(ang) * r * 363;
      pos2[i * 3 + 1] = y * 363 - 6;
      pos2[i * 3 + 2] = Math.sin(ang) * r * 363;
    }
    const starGeo2 = new THREE.BufferGeometry();
    starGeo2.setAttribute('position', new THREE.BufferAttribute(pos2, 3));
    this.estrelas2Mat = new THREE.PointsMaterial({
      color: 0xcfe0ff,
      size: 1.4,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    this.estrelas2 = new THREE.Points(starGeo2, this.estrelas2Mat);
    this.estrelas2.renderOrder = -9;
    this.estrelas2.frustumCulled = false;
    this.group.add(this.estrelas2);

    // Nuvens quadradinhas estilo Minecraft, andando devagar
    this.nuvemMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      fog: false,
      depthWrite: false,
    });
    const rndNuvem = mulberry(13579);
    for (let i = 0; i < 24; i++) {
      // Nuvem fofinha estilo Minecraft: grupinho de caixinhas quadradas
      // juntas (base larga + montinhos em cima), bem visível no céu.
      const grupo = new THREE.Group();
      const w = 30 + rndNuvem() * 42;
      const d = 16 + rndNuvem() * 22;
      // Base + montinhos mesclados numa malha só: antes eram ~96 draw
      // calls transparentes de nuvem por frame, agora são 24.
      const partes: THREE.BufferGeometry[] = [new THREE.BoxGeometry(w, 2.6, d)];
      const montinhos = 2 + Math.floor(rndNuvem() * 3);
      for (let m = 0; m < montinhos; m++) {
        const mw = w * (0.32 + rndNuvem() * 0.3);
        const md = d * (0.5 + rndNuvem() * 0.4);
        const parte = new THREE.BoxGeometry(mw, 2.4, md);
        parte.translate((rndNuvem() - 0.5) * w * 0.55, 2.2, (rndNuvem() - 0.5) * d * 0.4);
        partes.push(parte);
      }
      const nuvemGeo = mergeGeometries(partes) ?? partes[0];
      partes.forEach((g) => { if (g !== nuvemGeo) g.dispose(); });
      const nuvem = new THREE.Mesh(nuvemGeo, this.nuvemMat);
      nuvem.renderOrder = -8;
      grupo.add(nuvem);
      const baseX = (rndNuvem() - 0.5) * 420;
      const z = (rndNuvem() - 0.5) * 420;
      grupo.position.set(baseX, 54 + rndNuvem() * 15, z);
      this.group.add(grupo);
      this.nuvens.push({ mesh: grupo, baseX, z });
    }
  }

  update(
    timeOfDay: number,
    cameraPos: THREE.Vector3,
    weather: 'sol' | 'chuva' | 'tempestade',
    dimension: string,
    elapsed: number,
  ) {
    this.group.position.copy(cameraPos);

    // Mesmo ângulo do ciclo dia/noite do jogo (6h nasce, 18h se põe)
    const angle = (timeOfDay - 0.25) * Math.PI * 2;
    let sunY = Math.sin(angle);
    const sunX = Math.cos(angle);
    if (dimension === 'sombria') sunY = -0.65; // Sombria: noite roxa sempre
    if (dimension === 'tesouro') sunY = 0.6; // Tesouro: dia dourado sempre
    this.sunDir.set(sunX * 0.92, sunY, 0.39).normalize();

    const limpo = weather === 'sol' ? 1 : weather === 'chuva' ? 0.22 : 0.07;
    const dia = THREE.MathUtils.clamp((sunY + 0.08) / 0.5, 0, 1);
    const noite = THREE.MathUtils.clamp((-sunY + 0.04) / 0.3, 0, 1);
    // Pôr/nascer do sol: forte quando o sol está pertinho do horizonte
    const porDoSol = Math.max(0, 1 - Math.abs(sunY) / 0.34) * limpo;

    // Cores do degradê
    if (dimension === 'sombria') {
      _zenite.copy(SOMBRIA_ZENITE);
      _horizonte.copy(SOMBRIA_HORIZONTE);
    } else if (dimension === 'tesouro') {
      _zenite.copy(TESOURO_ZENITE);
      _horizonte.copy(TESOURO_HORIZONTE);
    } else if (sunY > 0.22) {
      _zenite.copy(DIA_ZENITE);
      _horizonte.copy(DIA_HORIZONTE);
    } else if (sunY > -0.22) {
      const f = (sunY + 0.22) / 0.44;
      _zenite.lerpColors(POR_ZENITE, DIA_ZENITE, f);
      _horizonte.lerpColors(POR_HORIZONTE, DIA_HORIZONTE, f);
    } else {
      const f = THREE.MathUtils.clamp((sunY + 0.55) / 0.33, 0, 1);
      _zenite.lerpColors(NOITE_ZENITE, POR_ZENITE, f);
      _horizonte.lerpColors(NOITE_HORIZONTE, POR_HORIZONTE, f);
    }
    if (weather !== 'sol') {
      const cinza = weather === 'chuva' ? 0.55 : 0.78;
      _zenite.lerp(CHUVA_CINZA, cinza * (0.35 + dia * 0.65));
      _horizonte.lerp(CHUVA_CINZA, cinza * (0.35 + dia * 0.65));
    }
    (this.domeMat.uniforms.uZenite.value as THREE.Color).copy(_zenite);
    (this.domeMat.uniforms.uHorizonte.value as THREE.Color).copy(_horizonte);
    (this.domeMat.uniforms.uSolDir.value as THREE.Vector3).copy(this.sunDir);
    this.domeMat.uniforms.uPorDoSol.value =
      dimension === 'overworld' ? porDoSol : 0;

    // Sol se movendo pelo céu (some embaixo do horizonte / na chuva)
    const solVisivel = THREE.MathUtils.clamp((sunY + 0.14) / 0.16, 0, 1) * limpo;
    this.sol.position.copy(this.sunDir).multiplyScalar(355);
    this.sol.lookAt(cameraPos);
    this.sol.visible = solVisivel > 0.01 && dimension !== 'sombria';
    this.solMat.opacity = solVisivel;
    // Sol laranja pertinho do horizonte, amarelo clarinho no alto
    _tmp.set(0xff8a3c);
    _tmp2.set(0xfff3b0);
    this.solMat.color.lerpColors(_tmp, _tmp2, THREE.MathUtils.clamp(sunY / 0.45, 0, 1));
    this.solBrilho.position.copy(this.sol.position);
    this.solBrilho.visible = this.sol.visible;
    this.solBrilhoMat.opacity = solVisivel * (0.55 + porDoSol * 0.45);

    // Lua do lado oposto do sol
    const luaVisivel = noite * limpo;
    this.lua.position.copy(this.sunDir).multiplyScalar(-355);
    this.lua.lookAt(cameraPos);
    this.lua.visible = luaVisivel > 0.01 && dimension !== 'tesouro';
    this.luaMat.opacity = luaVisivel;
    this.luaBrilho.position.copy(this.lua.position);
    this.luaBrilho.visible = this.lua.visible;
    this.luaBrilhoMat.opacity = luaVisivel * 0.75;

    // Estrelas cintilando de noite (bem visíveis; só somem na chuva)
    const cintila = 0.85 + Math.sin(elapsed * 2.3) * 0.15;
    this.estrelasMat.opacity = noite * limpo * cintila;
    this.estrelas.visible = this.estrelasMat.opacity > 0.01;
    this.estrelas.rotation.y = elapsed * 0.004; // céu girando bem devagarinho
    const cintila2 = 0.7 + Math.sin(elapsed * 3.1 + 1.7) * 0.3;
    this.estrelas2Mat.opacity = noite * limpo * cintila2 * 0.85;
    this.estrelas2.visible = this.estrelas2Mat.opacity > 0.01;
    this.estrelas2.rotation.y = elapsed * 0.004;

    // Nuvens: brancas de dia, rosinhas no pôr do sol, escurinhas de noite
    for (const n of this.nuvens) {
      if (!this.nuvensLigadas) break;
      const x = ((n.baseX + elapsed * 1.6 + 230) % 460) - 230;
      n.mesh.position.x = x;
      n.mesh.position.z = n.z;
    }
    _tmp.set(0xffffff);
    _tmp2.set(0xffb3c8);
    this.nuvemMat.color.lerpColors(_tmp, _tmp2, porDoSol * 0.8);
    _tmp.set(0x2b3a55);
    this.nuvemMat.color.lerp(_tmp, noite * 0.85);
    if (weather !== 'sol') this.nuvemMat.color.lerp(CHUVA_CINZA, 0.7);
    this.nuvemMat.opacity = weather === 'sol' ? 0.62 + dia * 0.3 : 0.92;
  }
}
