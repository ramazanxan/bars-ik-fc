"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Ball } from "./ball-stage";
import { useInView, usePrefersReducedMotion } from "./use-in-view";

// Pitch in metres-ish units: length along x, width along z.
const L = 3.4;
const W = 2.2;
const BALL_R = 0.06;
const GOAL_W = 0.5;
const GOAL_H = 0.2;
const GOAL_D = 0.16;

/** Striped grass with the full set of markings, drawn once onto a canvas. */
function usePitchTexture() {
  const texture = useMemo(() => {
    const px = 170; // pixels per unit
    const c = document.createElement("canvas");
    const m = 0.25; // grass margin around the lines
    c.width = Math.round((L + m * 2) * px);
    c.height = Math.round((W + m * 2) * px);
    const x = c.getContext("2d")!;
    const stripes = 12;
    const sw = c.width / stripes;
    for (let i = 0; i < stripes; i++) {
      x.fillStyle = i % 2 ? "#1f6a40" : "#237548";
      x.fillRect(i * sw, 0, sw + 1, c.height);
    }
    const X = (u: number) => (u + L / 2 + m) * px;
    const Y = (v: number) => (v + W / 2 + m) * px;
    x.strokeStyle = "rgba(255,255,255,0.92)";
    x.fillStyle = "rgba(255,255,255,0.92)";
    x.lineWidth = 5;
    x.strokeRect(X(-L / 2), Y(-W / 2), L * px, W * px);
    x.beginPath();
    x.moveTo(X(0), Y(-W / 2));
    x.lineTo(X(0), Y(W / 2));
    x.stroke();
    x.beginPath();
    x.arc(X(0), Y(0), 0.3 * px, 0, Math.PI * 2);
    x.stroke();
    const dot = (u: number, v: number) => {
      x.beginPath();
      x.arc(X(u), Y(v), 6, 0, Math.PI * 2);
      x.fill();
    };
    dot(0, 0);
    for (const s of [-1, 1]) {
      const gx = (s * L) / 2;
      // penalty and goal areas
      x.strokeRect(s > 0 ? X(gx - 0.55) : X(gx), Y(-0.65), 0.55 * px, 1.3 * px);
      x.strokeRect(s > 0 ? X(gx - 0.2) : X(gx), Y(-0.3), 0.2 * px, 0.6 * px);
      dot(gx - s * 0.37, 0);
      x.beginPath();
      x.arc(
        X(gx - s * 0.37),
        Y(0),
        0.3 * px,
        s > 0 ? Math.PI * 0.72 : -Math.PI * 0.28,
        s > 0 ? Math.PI * 1.28 : Math.PI * 0.28,
      );
      x.stroke();
    }
    // fade the outer margin into the page
    const fade = x.createRadialGradient(
      c.width / 2,
      c.height / 2,
      c.height * 0.55,
      c.width / 2,
      c.height / 2,
      c.width * 0.62,
    );
    fade.addColorStop(0, "rgba(0,0,0,1)");
    fade.addColorStop(1, "rgba(0,0,0,0)");
    x.globalCompositeOperation = "destination-in";
    x.fillStyle = fade;
    x.fillRect(0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 16;
    return { texture: t, w: L + m * 2, h: W + m * 2 };
  }, []);
  useEffect(() => () => texture.texture.dispose(), [texture]);
  return texture;
}

function useNetTexture() {
  const t = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d")!;
    x.strokeStyle = "rgba(255,255,255,0.75)";
    x.lineWidth = 2;
    x.strokeRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 4);
    return tex;
  }, []);
  useEffect(() => () => t.dispose(), [t]);
  return t;
}

/** Goal frame with a net whose back bulges when the ball goes in. */
function Goal({ side, bulge }: { side: 1 | -1; bulge: React.RefObject<number> }) {
  const net = useNetTexture();
  const back = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (back.current)
      back.current.position.x = side * (L / 2 + GOAL_D + (bulge.current ?? 0) * 0.09);
  });
  const post = (z: number) => (
    <mesh position={[side * (L / 2), GOAL_H / 2, z]} castShadow>
      <cylinderGeometry args={[0.012, 0.012, GOAL_H, 10]} />
      <meshStandardMaterial color="#f4f6f8" roughness={0.4} />
    </mesh>
  );
  const netMat = (
    <meshStandardMaterial
      map={net}
      transparent
      alphaTest={0.2}
      side={THREE.DoubleSide}
      color="#ffffff"
    />
  );
  return (
    <group>
      {post(-GOAL_W / 2)}
      {post(GOAL_W / 2)}
      <mesh position={[side * (L / 2), GOAL_H, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, GOAL_W + 0.024, 10]} />
        <meshStandardMaterial color="#f4f6f8" roughness={0.4} />
      </mesh>
      {/* back, roof and sides of the net */}
      <mesh
        ref={back}
        position={[side * (L / 2 + GOAL_D), GOAL_H / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[GOAL_W, GOAL_H]} />
        {netMat}
      </mesh>
      <mesh position={[side * (L / 2 + GOAL_D / 2), GOAL_H, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[GOAL_D, GOAL_W]} />
        {netMat}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[side * (L / 2 + GOAL_D / 2), GOAL_H / 2, (s * GOAL_W) / 2]}>
          <planeGeometry args={[GOAL_D, GOAL_H]} />
          {netMat}
        </mesh>
      ))}
    </group>
  );
}

/** Small figure: sky-blue Bars kit or white for the opponents. */
function Player({ p, home }: { p: [number, number]; home: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const seed = useMemo(() => Math.random() * 10, []);
  useFrame(({ clock }) => {
    if (ref.current)
      ref.current.position.y = Math.abs(Math.sin(clock.getElapsedTime() * 3 + seed)) * 0.012;
  });
  return (
    <group ref={ref} position={[p[0], 0, p[1]]}>
      <mesh position={[0, 0.075, 0]} castShadow>
        <capsuleGeometry args={[0.035, 0.07, 4, 12]} />
        <meshStandardMaterial color={home ? "#47a4e3" : "#eef2f6"} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.03, 0.028, 0.05, 12]} />
        <meshStandardMaterial color={home ? "#142235" : "#2e343b"} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.165, 0]} castShadow>
        <sphereGeometry args={[0.03, 14, 10]} />
        <meshStandardMaterial color="#c4906d" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <circleGeometry args={[0.045, 16]} />
        <meshBasicMaterial color="#000" transparent opacity={0.3} depthWrite={false} />
      </mesh>
    </group>
  );
}

const HOME: [number, number][] = [
  [-1.3, 0],
  [-0.6, -0.55],
  [-0.55, 0.5],
  [0.15, -0.2],
  [0.7, 0.55],
  [0.9, -0.45],
];
const AWAY: [number, number][] = [
  [1.55, 0],
  [1.0, 0.1],
  [0.45, -0.65],
  [0.35, 0.3],
  [-0.2, 0.6],
  [-0.15, -0.6],
];

type Leg = { from: THREE.Vector3; to: THREE.Vector3; dur: number; hop: number; shot: boolean };

/** Ball passing between the Bars players, then a shot into the opponents' net. */
function Play({ motion, kick }: { motion: boolean; kick: React.RefObject<boolean> }) {
  const ball = useRef<THREE.Group>(null);
  const bulge = useRef(0);
  const still = useRef(0);
  const st = useRef({
    leg: null as Leg | null,
    t: 0,
    holder: 0,
    passes: 0,
    wait: 0.4,
  });
  const axis = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);

  const at = (i: number) => new THREE.Vector3(HOME[i][0] + 0.07, BALL_R, HOME[i][1]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const s = st.current;
    const b = ball.current;
    if (!b) return;
    bulge.current = THREE.MathUtils.damp(bulge.current, 0, 4, dt);
    if (!motion) {
      b.position.copy(at(3));
      return;
    }
    if (!s.leg) {
      s.wait -= dt;
      if (s.wait > 0 && !kick.current) return;
      const from = at(s.holder);
      const shoot = kick.current || s.passes >= 4;
      kick.current = false;
      if (shoot) {
        const to = new THREE.Vector3(
          L / 2 + 0.08,
          BALL_R + 0.04 + Math.random() * 0.06,
          (Math.random() - 0.5) * GOAL_W * 0.7,
        );
        s.leg = { from, to, dur: 0.75, hop: 0.12, shot: true };
      } else {
        let next = s.holder;
        while (next === s.holder) next = 1 + Math.floor(Math.random() * (HOME.length - 1));
        // passes drift forward, toward the opponents' goal
        if (Math.random() < 0.6) next = Math.min(HOME.length - 1, Math.max(s.holder, next));
        if (next === s.holder) next = s.holder === HOME.length - 1 ? 3 : s.holder + 1;
        const to = at(next);
        const dist = from.distanceTo(to);
        s.leg = {
          from,
          to,
          dur: 0.45 + dist * 0.45,
          hop: Math.random() < 0.3 ? 0.1 : 0,
          shot: false,
        };
        s.holder = next;
        s.passes++;
      }
      s.t = 0;
    }
    const leg = s.leg;
    s.t += dt / leg.dur;
    const k = Math.min(s.t, 1);
    const e = 1 - Math.pow(1 - k, 2); // the ball slows as it rolls
    const prev = b.position.clone();
    b.position.lerpVectors(leg.from, leg.to, e);
    b.position.y = THREE.MathUtils.lerp(leg.from.y, leg.to.y, e) + Math.sin(Math.PI * e) * leg.hop;
    // roll: rotate around the axis perpendicular to travel
    const move = b.position.clone().sub(prev);
    move.y = 0;
    const d = move.length();
    if (d > 1e-5) {
      axis.set(move.z, 0, -move.x).normalize();
      q.setFromAxisAngle(axis, d / BALL_R);
      b.quaternion.premultiply(q);
    }
    if (k >= 1) {
      if (leg.shot) {
        bulge.current = 1;
        s.holder = 0;
        s.passes = 0;
        s.wait = 1.2;
        // restart from the keeper after the goal
        b.position.copy(at(0));
      } else {
        s.wait = 0.25 + Math.random() * 0.5;
      }
      s.leg = null;
    }
  });

  return (
    <>
      <group ref={ball} position={at(0).toArray()} scale={BALL_R}>
        <Ball spin={false} />
      </group>
      <Goal side={1} bulge={bulge} />
      <Goal side={-1} bulge={still} />
    </>
  );
}

function Pitch({ motion }: { motion: boolean }) {
  const { texture, w, h } = usePitchTexture();
  const group = useRef<THREE.Group>(null);
  const kick = useRef(false);
  useFrame(({ clock }) => {
    if (group.current && motion)
      group.current.rotation.y = -0.35 + Math.sin(clock.getElapsedTime() * 0.15) * 0.12;
  });
  return (
    <group
      ref={group}
      rotation={[0, -0.35, 0]}
      onClick={() => (kick.current = true)}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={texture} transparent roughness={0.95} />
      </mesh>
      {HOME.map((p, i) => (
        <Player key={`h${i}`} p={p} home />
      ))}
      {AWAY.map((p, i) => (
        <Player key={`a${i}`} p={p} home={false} />
      ))}
      <Play motion={motion} kick={kick} />
    </group>
  );
}

export default function PitchStage({ label }: { label: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  return (
    <div ref={ref} className="h-full w-full" role="img" aria-label={label}>
      <Canvas
        shadows
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 3.0, 3.9], fov: 38 }}
        onCreated={({ camera }) => camera.lookAt(0, 0, 0.1)}
        gl={{ alpha: true, antialias: true }}
      >
        <hemisphereLight args={["#e6f2ff", "#0b1016", 1.2]} />
        <directionalLight
          position={[2, 4, 2]}
          intensity={2.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-3, 1.5, -2]} intensity={0.8} color="#47a4e3" />
        <Pitch motion={!reduced} />
      </Canvas>
    </div>
  );
}
