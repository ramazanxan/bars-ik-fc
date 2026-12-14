"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useInView, usePrefersReducedMotion } from "./use-in-view";

// Panel centres of a classic ball: 12 pentagons (icosahedron vertices) and 20 hexagons (face centres).
function panelCentres() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const ico = [
    [-1, phi, 0],
    [1, phi, 0],
    [-1, -phi, 0],
    [1, -phi, 0],
    [0, -1, phi],
    [0, 1, phi],
    [0, -1, -phi],
    [0, 1, -phi],
    [phi, 0, -1],
    [phi, 0, 1],
    [-phi, 0, -1],
    [-phi, 0, 1],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z).normalize());
  const dodeca: THREE.Vector3[] = [];
  const g = new THREE.IcosahedronGeometry(1, 0);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i += 3) {
    const c = new THREE.Vector3();
    for (let k = 0; k < 3; k++) c.add(new THREE.Vector3().fromBufferAttribute(p, i + k));
    dodeca.push(c.normalize());
  }
  g.dispose();
  return [...ico, ...dodeca];
}

/**
 * Ball with crisp panels and seams drawn per pixel: the nearest panel centre decides the colour,
 * the gap to the second nearest draws the stitching. Sharp at any size.
 */
export function Ball({ spin }: { spin: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: "#f2f5f8", roughness: 0.38 });
    const centres = panelCentres();
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uCentres = { value: centres };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vBallPos;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvBallPos = position;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nvarying vec3 vBallPos;\nuniform vec3 uCentres[32];",
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          vec3 n = normalize(vBallPos);
          float d1 = 1e3; float d2 = 1e3; int best = 0;
          for (int i = 0; i < 32; i++) {
            float d = 1.0 - dot(n, uCentres[i]);
            if (d < d1) { d2 = d1; d1 = d; best = i; } else if (d < d2) { d2 = d; }
          }
          float aa = fwidth(d2 - d1) * 1.2;
          float seam = 1.0 - smoothstep(0.004, 0.004 + aa, d2 - d1);
          vec3 panel = best < 12 ? vec3(0.055, 0.09, 0.14) : diffuseColor.rgb;
          diffuseColor.rgb = mix(panel, vec3(0.32, 0.36, 0.42), seam * (best < 12 ? 0.0 : 0.85));`,
        );
    };
    return m;
  }, []);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, dt) => {
    if (spin && ref.current) {
      ref.current.rotation.y += dt * 0.35;
      ref.current.rotation.x += dt * 0.12;
    }
  });

  return (
    <group ref={ref}>
      <mesh material={material} castShadow>
        <sphereGeometry args={[1, 96, 64]} />
      </mesh>
    </group>
  );
}

const GRAVITY = 9.8;

/** Ball that keeps bouncing on a patch of turf; a click or tap kicks it higher with extra spin. */
function BouncingBall({ motion }: { motion: boolean }) {
  const body = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const state = useRef({ y: 1.2, vy: 0, spinX: 2.2, spinY: 0.8, x: 0, vx: 0 });
  const R = 0.42;

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const s = state.current;
    const g = body.current;
    if (!g) return;
    if (motion) {
      s.vy -= GRAVITY * dt;
      s.y += s.vy * dt;
      s.x += s.vx * dt;
      s.vx *= 0.985;
      if (Math.abs(s.x) > 0.55) {
        s.x = Math.sign(s.x) * 0.55;
        s.vx *= -0.6;
      }
      if (s.y < 0) {
        s.y = 0;
        // keep a steady rhythm: always bounce back to at least a small hop
        s.vy = Math.max(-s.vy * 0.72, 3.6);
        s.spinX *= 0.9;
        s.spinX = Math.max(s.spinX, 1.6);
      }
      g.rotation.x += s.spinX * dt;
      g.rotation.z -= s.vx * dt * 2;
      g.rotation.y += s.spinY * dt;
    }
    // squash on contact, stretch in flight
    const near = Math.max(0, 1 - s.y / 0.12);
    const stretch = 1 + Math.min(Math.abs(s.vy) * 0.012, 0.06) * (1 - near);
    const squash = 1 - 0.14 * near;
    g.position.set(s.x, R * squash + s.y, 0);
    g.scale.set(
      R / Math.sqrt(squash * stretch),
      R * squash * stretch,
      R / Math.sqrt(squash * stretch),
    );
    if (shadow.current) {
      const k = 1 / (1 + s.y * 0.7);
      shadow.current.position.x = s.x;
      shadow.current.scale.setScalar(k);
      (shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.55 * k;
    }
  });

  const kick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const s = state.current;
    s.vy = 6.2 + Math.random() * 1.2;
    s.vx = (Math.random() - 0.5) * 2.4;
    s.spinX = 9 + Math.random() * 4;
    s.spinY = (Math.random() - 0.5) * 6;
  };

  return (
    <group position={[0, -0.95, 0]}>
      <group
        ref={body}
        onClick={kick}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <Ball spin={false} />
      </group>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <circleGeometry args={[0.42, 40]} />
        <meshBasicMaterial color="#000" transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <Turf />
    </group>
  );
}

/** A disc of striped turf with the centre circle and halfway line. */
function Turf() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const x = c.getContext("2d")!;
    for (let i = 0; i < 8; i++) {
      x.fillStyle = i % 2 ? "#1d5a3a" : "#226843";
      x.fillRect(i * 64, 0, 64, 512);
    }
    x.strokeStyle = "rgba(255,255,255,0.85)";
    x.lineWidth = 6;
    x.beginPath();
    x.arc(256, 256, 150, 0, Math.PI * 2);
    x.moveTo(256, 0);
    x.lineTo(256, 512);
    x.stroke();
    x.fillStyle = "rgba(255,255,255,0.9)";
    x.beginPath();
    x.arc(256, 256, 10, 0, Math.PI * 2);
    x.fill();
    // fade the edge into the page
    const g = x.createRadialGradient(256, 256, 150, 256, 256, 256);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.globalCompositeOperation = "destination-in";
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.05, 64]} />
      <meshStandardMaterial map={texture} transparent roughness={0.95} depthWrite={false} />
    </mesh>
  );
}

/** Slow spinning ball, used on the 404 page. */
function SpinningBall({ motion }: { motion: boolean }) {
  return <Ball spin={motion} />;
}

export default function BallStage({
  label,
  variant = "spin",
}: {
  label: string;
  /** "bounce": the ball hops on a patch of turf and can be kicked with a click. */
  variant?: "spin" | "bounce";
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  const bounce = variant === "bounce";
  return (
    <div ref={ref} className="h-full w-full" role="img" aria-label={label}>
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={bounce ? { position: [0, 0.55, 4.1], fov: 36 } : { position: [0, 0, 3.6], fov: 35 }}
        gl={{ alpha: true, antialias: true }}
      >
        <hemisphereLight args={["#cfe6ff", "#0b1016", 1]} />
        <directionalLight position={[3, 3, 4]} intensity={2.2} />
        <directionalLight position={[-3, -1, -2]} intensity={1.2} color="#47a4e3" />
        {bounce ? <BouncingBall motion={!reduced} /> : <SpinningBall motion={!reduced} />}
      </Canvas>
    </div>
  );
}
