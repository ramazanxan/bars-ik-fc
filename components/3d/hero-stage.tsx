"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { Ball } from "./ball-stage";
import { useInView, usePrefersReducedMotion } from "./use-in-view";

// Outline of the crest's shield, traced from the artwork (1 unit = half the shield width).
const HALF: [number, number][] = [
  [0, 1.23],
  [0.36, 1.06],
  [0.87, 0.94],
  [1, 0.81],
  [1, -0.09],
  [0.96, -0.21],
  [0.92, -0.34],
  [0.86, -0.47],
  [0.79, -0.6],
  [0.7, -0.72],
  [0.58, -0.85],
  [0.43, -0.98],
  [0.24, -1.11],
  [0, -1.2],
];
const DEPTH = 0.16;
const BEVEL = 0.035;
const ART = 330 / 117.5; // artwork plane size in units
const ART_Y = 0.043;

function shieldShape() {
  const pts = [
    ...HALF,
    ...HALF.slice(1, -1)
      .reverse()
      .map(([x, y]) => [-x, y] as [number, number]),
  ];
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) =>
    i ? shape.lineTo(x * 0.97, y * 0.97) : shape.moveTo(x * 0.97, y * 0.97),
  );
  shape.closePath();
  return shape;
}

/** The club crest as a solid shield: artwork on both faces, a white rim between. */
function Crest({ motion }: { motion: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const art = useTexture("/brand/bars-crest-1024.webp");
  art.colorSpace = THREE.SRGBColorSpace;
  art.anisotropy = 16;
  art.minFilter = THREE.LinearMipmapLinearFilter;
  art.magFilter = THREE.LinearFilter;
  const geometry = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shieldShape(), {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: 0.03,
      bevelSegments: 4,
      curveSegments: 4,
    });
    g.translate(0, 0, -DEPTH / 2);
    return g;
  }, []);
  const face = DEPTH / 2 + BEVEL + 0.003;

  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g || !motion) return;
    const t = clock.getElapsedTime();
    g.rotation.y = Math.sin(t * 0.55) * 0.55;
    g.rotation.x = Math.sin(t * 0.4) * 0.06;
    g.position.y = 0.02 + Math.sin(t * 0.9) * 0.06;
  });

  return (
    <group ref={ref} scale={1.12} position={[0, 0.02, 0]}>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color="#eef2f6" roughness={0.35} metalness={0.15} />
      </mesh>
      <mesh position={[0, ART_Y, face]}>
        <planeGeometry args={[ART, ART]} />
        <meshStandardMaterial map={art} transparent alphaTest={0.4} roughness={0.45} />
      </mesh>
      <mesh position={[0, ART_Y, -face]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[ART, ART]} />
        <meshStandardMaterial map={art} transparent alphaTest={0.4} roughness={0.45} />
      </mesh>
    </group>
  );
}

/** Ball circling the crest on a tilted orbit, passing behind and in front of it. */
function OrbitingBall({ motion }: { motion: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = motion ? clock.getElapsedTime() * 0.7 : 0.9;
    g.position.set(Math.cos(t) * 1.6, -0.85 + Math.sin(t * 2) * 0.1, Math.sin(t) * 0.85);
  });
  return (
    <group ref={ref} scale={0.3}>
      <Ball spin={motion} />
    </group>
  );
}

export default function HeroStage({ label }: { label: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  const motion = !reduced;
  return (
    <div ref={ref} className="h-full w-full" role="img" aria-label={label}>
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 5.5], fov: 40 }}
        gl={{ alpha: true, antialias: true }}
      >
        <hemisphereLight args={["#e6f2ff", "#0b1016", 1.1]} />
        <directionalLight position={[2.5, 3, 4]} intensity={2.4} />
        <directionalLight position={[-3, 1, -3]} intensity={1.8} color="#47a4e3" />
        <Suspense fallback={null}>
          <Crest motion={motion} />
        </Suspense>
        <OrbitingBall motion={motion} />
      </Canvas>
    </div>
  );
}
