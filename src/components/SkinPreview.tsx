import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createCharacterModel, type CharacterRig } from '../engine/models.ts';
import { type ArmorLoadout, type SkinConfig } from '../shared/types.ts';

interface SkinPreviewProps {
  skin: SkinConfig;
  name: string;
  armor?: ArmorLoadout;
  compact?: boolean;
  /** Só o personagem, sem caixa, nome nem botões (uso em cenas). */
  bare?: boolean;
}

export function SkinPreview({ skin, name, armor, compact = false, bare = false }: SkinPreviewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<CharacterRig | null>(null);
  const walkingRef = useRef(false);
  const [walkingPreview, setWalkingPreview] = useState(false);

  const w = compact ? 156 : 196;
  const h = compact ? 170 : 210;

  useEffect(() => {
    walkingRef.current = walkingPreview;
  }, [walkingPreview]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    // CLIQUE-MINECRAFT (18/12): no lobby (compact+bare) o personagem
    // e uma FOTO 3D parada: renderiza poucos frames e para. Antes
    // era um segundo WebGL animando a 20fps disputando GPU/CPU com
    // o toque nos botoes. Na tela de Skin (nao-compact) anima igual.
    const fotoLobby = compact && bare;
    let isSoft = fotoLobby;
    try {
      if (fotoLobby) throw new Error('lobby');
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) isSoft = true;
      else {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        isSoft = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      }
    } catch {
      isSoft = true;
    }

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoft && !compact, alpha: true, powerPreference: 'low-power' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoft || compact ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 30);
    camera.position.set(0, 1.35, 3.35);
    camera.lookAt(0, 1.05, 0);

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 1.0);
    const key = new THREE.DirectionalLight(0xfff1d0, 1.4);
    key.position.set(2.5, 4, 3);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.6);
    rim.position.set(-2.5, 2, -2);
    scene.add(hemi, key, rim);

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.8, 0.12, 20),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 }),
    );
    pedestal.position.y = -0.06;
    scene.add(pedestal);

    const rig = createCharacterModel(name, skin, false);
    rig.setHeldBlock(0);
    rig.setArmor(armor);
    scene.add(rig.group);
    rigRef.current = rig;

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    let framesFoto = 0;
    const tick = () => {
      if (disposed) return;
      if (fotoLobby && framesFoto >= 4) return; // foto pronta: para de vez
      framesFoto++;
      const elapsed = clock.elapsedTime;
      clock.getDelta();
      rig.group.rotation.y = Math.sin(elapsed * 0.75) * 0.65;
      rig.animate(elapsed, walkingRef.current, false, false, false);
      renderer.render(scene, camera);
      if (isSoft) {
        frameId = window.setTimeout(tick, 90);
      } else if (compact) {
        frameId = window.setTimeout(tick, 120);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.dispose();
      if (renderer.domElement.parentElement === el) {
        el.removeChild(renderer.domElement);
      }
      rigRef.current = null;
    };
  }, [w, h]);

  useEffect(() => {
    rigRef.current?.updateLook(name, skin);
  }, [name, skin, w, h]);

  useEffect(() => {
    rigRef.current?.setArmor(armor);
  }, [armor]);

  if (bare) {
    return <div ref={mountRef} style={{ width: w, height: h }} />;
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-slate-950/90 p-2.5">
      <div className="mb-0.5 text-xs font-semibold text-slate-200">{name || 'Brasileiro'}</div>
      <div ref={mountRef} style={{ width: w, height: h }} />
      <div className="mt-1 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setWalkingPreview(false)}
          className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${
            !walkingPreview
              ? 'border-emerald-500 bg-emerald-600 text-white'
              : 'border-white/10 bg-slate-900 text-slate-300'
          }`}
        >
          Parado
        </button>
        <button
          type="button"
          onClick={() => setWalkingPreview(true)}
          className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${
            walkingPreview
              ? 'border-emerald-500 bg-emerald-600 text-white'
              : 'border-white/10 bg-slate-900 text-slate-300'
          }`}
        >
          Andando
        </button>
      </div>
      <div className="mt-1 text-[10px] text-slate-400">{skin.presetName}</div>
    </div>
  );
}
