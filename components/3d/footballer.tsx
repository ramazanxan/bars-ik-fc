"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const KIT = {
  jersey: "#47a4e3",
  trim: "#0b1016",
  shorts: "#142235",
  socks: "#47a4e3",
  boots: "#111418",
  skin: "#c4906d",
  hair: "#1c1511",
  eyes: "#1a1412",
  lips: "#9a5f4e",
} as const;

// Shirt silhouette (radius, height), turned around the body axis and flattened front to back.
const SHIRT: [number, number][] = [
  [0.172, 0.97],
  [0.176, 1.04],
  [0.166, 1.12],
  [0.172, 1.2],
  [0.19, 1.29],
  [0.2, 1.36],
  [0.192, 1.42],
  [0.13, 1.465],
  [0.07, 1.48],
];
const TORSO_SCALE: [number, number, number] = [1.12, 1, 0.68];

function profile(from: number, to: number, grow = 1.012) {
  return SHIRT.filter(([, y]) => y >= from && y <= to).map(
    ([r, y]) => new THREE.Vector2(r * grow, y),
  );
}

function fontFamily(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-heading").trim();
  return v || "sans-serif";
}

/** Surname and number printed on the back, drawn once per player. */
function useBackPrint(name: string, number?: number | null) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let cancelled = false;
    const family = fontFamily();
    // Kyrgyz surnames like "Жыргалбек уулу" print as their first part, the way kits do.
    const words = name.split(" ");
    const last =
      words.length > 1 && /^(уулу|кызы|uulu|kyzy)$/i.test(words.at(-1) ?? "")
        ? words.at(-2)
        : words.at(-1);
    const surname = (last ?? name).toUpperCase();
    const draw = () => {
      if (cancelled) return;
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = KIT.trim;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.font = `600 56px ${family}`;
      const fit = Math.min(1, 440 / ctx.measureText(surname).width);
      ctx.font = `600 ${Math.floor(56 * fit)}px ${family}`;
      ctx.fillText(surname, 256, 96);
      if (number != null) {
        ctx.font = `600 300px ${family}`;
        ctx.fillText(String(number), 256, 420);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      setTexture((old) => {
        old?.dispose();
        return tex;
      });
    };
    document.fonts.load(`600 56px ${family}`).then(draw, draw);
    return () => {
      cancelled = true;
    };
  }, [name, number]);
  useEffect(() => () => texture?.dispose(), [texture]);
  return texture;
}

function Mat({
  color,
  roughness = 0.6,
  side,
}: {
  color: string;
  roughness?: number;
  side?: THREE.Side;
}) {
  return <meshStandardMaterial color={color} roughness={roughness} side={side} />;
}

/** Tapered limb segment between two heights, centred on its own axis. */
function Segment({
  y,
  h,
  top,
  bottom,
  color,
  x = 0,
  z = 0,
  roughness,
}: {
  y: number;
  h: number;
  top: number;
  bottom: number;
  color: string;
  x?: number;
  z?: number;
  roughness?: number;
}) {
  return (
    <mesh position={[x, y, z]} castShadow>
      <cylinderGeometry args={[top, bottom, h, 20]} />
      <Mat color={color} roughness={roughness} />
    </mesh>
  );
}

function Ball({
  p,
  r,
  color,
  scale,
  roughness,
}: {
  p: [number, number, number];
  r: number;
  color: string;
  scale?: [number, number, number];
  roughness?: number;
}) {
  return (
    <mesh position={p} scale={scale} castShadow>
      <sphereGeometry args={[r, 24, 16]} />
      <Mat color={color} roughness={roughness} />
    </mesh>
  );
}

function Leg({ side }: { side: 1 | -1 }) {
  const x = side * 0.095;
  return (
    <group>
      {/* boot */}
      <mesh
        position={[x, 0.045, 0.035]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1, 1, 0.8]}
        castShadow
      >
        <capsuleGeometry args={[0.047, 0.15, 6, 16]} />
        <Mat color={KIT.boots} roughness={0.3} />
      </mesh>
      {/* sock with a navy band under the knee */}
      <Segment x={x} y={0.13} h={0.1} top={0.046} bottom={0.042} color={KIT.socks} />
      <Segment x={x} y={0.33} h={0.3} top={0.062} bottom={0.046} color={KIT.socks} />
      <Segment x={x} y={0.49} h={0.03} top={0.063} bottom={0.063} color={KIT.trim} />
      {/* knee and thigh */}
      <Ball p={[x, 0.53, 0.008]} r={0.057} color={KIT.skin} />
      <Segment
        x={x}
        y={0.65}
        h={0.24}
        top={0.082}
        bottom={0.058}
        color={KIT.skin}
        roughness={0.7}
      />
      {/* shorts leg with a white hem */}
      <Segment x={x} y={0.83} h={0.18} top={0.108} bottom={0.1} color={KIT.shorts} />
      <Segment x={x} y={0.745} h={0.012} top={0.101} bottom={0.101} color="#e8eef4" />
    </group>
  );
}

function Arm({ side, jersey }: { side: 1 | -1; jersey: THREE.Material }) {
  return (
    <group position={[side * 0.212, 1.405, 0]} rotation={[0.04, 0, side * 0.13]}>
      <mesh material={jersey} castShadow>
        <sphereGeometry args={[0.078, 24, 16]} />
      </mesh>
      <mesh position={[0, -0.085, 0]} material={jersey} castShadow>
        <cylinderGeometry args={[0.077, 0.066, 0.17, 20]} />
      </mesh>
      <Segment y={-0.17} h={0.016} top={0.066} bottom={0.066} color={KIT.trim} />
      <Segment y={-0.235} h={0.13} top={0.047} bottom={0.04} color={KIT.skin} roughness={0.7} />
      <Ball p={[0, -0.305, 0]} r={0.039} color={KIT.skin} />
      <group position={[0, -0.305, 0]} rotation={[-0.12, 0, 0]}>
        <Segment y={-0.12} h={0.24} top={0.04} bottom={0.031} color={KIT.skin} roughness={0.7} />
        <Ball p={[0, -0.27, 0.004]} r={0.042} scale={[0.75, 1.3, 0.55]} color={KIT.skin} />
      </group>
    </group>
  );
}

/** A generic, stylised face: it stands for "a player", it is not anyone's likeness. */
function Head() {
  return (
    <group position={[0, 1.655, 0.005]}>
      <Ball p={[0, 0, 0]} r={0.104} scale={[0.86, 1.08, 0.97]} color={KIT.skin} roughness={0.65} />
      <Ball
        p={[0, -0.048, 0.012]}
        r={0.078}
        scale={[0.92, 0.92, 1]}
        color={KIT.skin}
        roughness={0.65}
      />
      {/* short hair: a cap over the crown and the back of the head */}
      <mesh position={[0, 0.012, -0.004]} rotation={[-0.35, 0, 0]} scale={[0.9, 1.07, 1]}>
        <sphereGeometry args={[0.106, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
        <Mat color={KIT.hair} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Ball
            p={[s * 0.089, -0.008, -0.005]}
            r={0.026}
            scale={[0.45, 1, 0.75]}
            color={KIT.skin}
          />
          {/* eye white, iris, brow */}
          <Ball
            p={[s * 0.033, 0.006, 0.086]}
            r={0.013}
            scale={[1.25, 0.8, 0.5]}
            color="#f1ede8"
            roughness={0.3}
          />
          <Ball p={[s * 0.033, 0.006, 0.092]} r={0.007} color={KIT.eyes} roughness={0.2} />
          <mesh position={[s * 0.034, 0.03, 0.09]} rotation={[0.2, 0, s * -0.12]}>
            <boxGeometry args={[0.032, 0.007, 0.01]} />
            <Mat color={KIT.hair} roughness={0.9} />
          </mesh>
        </group>
      ))}
      <Ball p={[0, -0.018, 0.098]} r={0.016} scale={[0.85, 1.4, 1]} color={KIT.skin} />
      <mesh position={[0, -0.058, 0.088]}>
        <boxGeometry args={[0.034, 0.006, 0.01]} />
        <Mat color={KIT.lips} roughness={0.5} />
      </mesh>
    </group>
  );
}

/** Footballer in the Bars kit, about 1.8 units tall, feet at y = 0. */
export function Footballer({
  name,
  number,
  animateIn = true,
}: {
  name: string;
  number?: number | null;
  animateIn?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const backPrint = useBackPrint(name, number);
  const crest = useTexture("/brand/bars-crest-256.webp");
  crest.colorSpace = THREE.SRGBColorSpace;

  const jersey = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: KIT.jersey,
        roughness: 0.55,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const shirt = useMemo(() => new THREE.LatheGeometry(profile(0, 2, 1), 40), []);
  const backBand = useMemo(
    () => new THREE.LatheGeometry(profile(1.04, 1.42), 24, Math.PI - 0.8, 1.6),
    [],
  );
  const crestBand = useMemo(
    () =>
      new THREE.LatheGeometry(
        [new THREE.Vector2(0.196, 1.32), new THREE.Vector2(0.203, 1.37)],
        8,
        0.3,
        0.36,
      ),
    [],
  );
  useEffect(
    () => () => [shirt, backBand, crestBand, jersey].forEach((g) => g.dispose()),
    [shirt, backBand, crestBand, jersey],
  );

  // Entrance: a quarter turn and a small rise, damped to rest.
  useEffect(() => {
    if (!group.current) return;
    group.current.rotation.y = animateIn ? -Math.PI / 2 : 0;
    group.current.position.y = animateIn ? -0.06 : 0;
  }, [animateIn]);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, 0, 6, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, 0, 6, dt);
  });

  return (
    <group ref={group}>
      <Leg side={-1} />
      <Leg side={1} />
      {/* shorts waist */}
      <mesh position={[0, 0.93, 0]} scale={[1, 1, 0.72]} castShadow>
        <cylinderGeometry args={[0.188, 0.2, 0.16, 32]} />
        <Mat color={KIT.shorts} />
      </mesh>
      {/* shirt */}
      <mesh geometry={shirt} material={jersey} scale={TORSO_SCALE} castShadow />
      {backPrint ? (
        <mesh geometry={backBand} scale={TORSO_SCALE}>
          <meshStandardMaterial
            map={backPrint}
            transparent
            roughness={0.6}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ) : null}
      <mesh geometry={crestBand} scale={TORSO_SCALE}>
        <meshStandardMaterial
          map={crest}
          transparent
          roughness={0.5}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* collar */}
      <mesh
        position={[0, 1.468, 0.004]}
        rotation={[Math.PI / 2 - 0.12, 0, 0]}
        scale={[1.05, 0.8, 1]}
      >
        <torusGeometry args={[0.07, 0.014, 10, 28]} />
        <Mat color={KIT.trim} roughness={0.5} />
      </mesh>
      <Arm side={-1} jersey={jersey} />
      <Arm side={1} jersey={jersey} />
      {/* neck */}
      <Segment y={1.52} h={0.1} top={0.046} bottom={0.054} color={KIT.skin} roughness={0.7} />
      <Head />
    </group>
  );
}
