import * as THREE from 'three';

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
const DIA_ZENITE = new THREE.Color(0x2e7fd9);
const DIA_HORIZONTE = new THREE.Color(0xc4e7ff);
const POR_ZENITE = new THREE.Color(0x4a4a8f);
const POR_HORIZONTE = new THREE.Color(0xff8a4a);
const POR_ROSA = new THREE.Color(0xff6b9a);
const NOITE_ZENITE = new THREE.Color(0x040918);
const NOITE_HORIZONTE = new THREE.Color(0x13233f);
const CHUVA_CINZA = new THREE.Color(0x64748b);
const TESOURO_ZENITE = new THREE.Color(0x3a7bd5);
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
  private nuvens: { mesh: THREE.Mesh; baseX: number; z: number }[] = [];
  private nuvemMat: THREE.MeshBasicMaterial;
  private simplificado = false;
  private nuvensLigadas = true;

  /** Configuração de Renderização: nuvens ligadas/desligadas. */
  setNuvens(on: boolean) {
    this.nuvensLigadas = on;
    for (const n of this.nuvens) n.mesh.visible = on && !this.simplificado;
  }

  /** Modo de Otimização: esconde estrelas e nuvens (sol, lua e degradê ficam). */
  setSimplificado(on: boolean) {
    this.simplificado = on;
    if (on) {
      this.estrelas.visible = false;
      for (const n of this.nuvens) n.mesh.visible = false;
    } else {
      for (const n of this.nuvens) n.mesh.visible = this.nuvensLigadas;
    }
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
          float h = smoothstep(-0.06, 0.42, vDir.y);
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
    const N = 650;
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
      size: 1.7,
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

    // Nuvens quadradinhas estilo Minecraft, andando devagar
    this.nuvemMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.82,
      fog: false,
      depthWrite: false,
    });
    const rndNuvem = mulberry(13579);
    for (let i = 0; i < 18; i++) {
      const w = 26 + rndNuvem() * 44;
      const d = 14 + rndNuvem() * 22;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), this.nuvemMat);
      const baseX = (rndNuvem() - 0.5) * 440;
      const z = (rndNuvem() - 0.5) * 440;
      mesh.position.set(baseX, 58 + rndNuvem() * 16, z);
      mesh.renderOrder = -8;
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.nuvens.push({ mesh, baseX, z });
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

    // Estrelas cintilando de noite
    const cintila = 0.82 + Math.sin(elapsed * 2.3) * 0.18;
    this.estrelasMat.opacity = noite * limpo * cintila;
    this.estrelas.visible = !this.simplificado && this.estrelasMat.opacity > 0.01;
    this.estrelas.rotation.y = elapsed * 0.004; // céu girando bem devagarinho

    // Nuvens: brancas de dia, rosinhas no pôr do sol, escurinhas de noite
    for (const n of this.nuvens) {
      if (this.simplificado || !this.nuvensLigadas) break;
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
    this.nuvemMat.opacity = weather === 'sol' ? 0.5 + dia * 0.32 : 0.9;
  }
}
