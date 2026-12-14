"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useInView, usePrefersReducedMotion } from "./use-in-view";

const FUR = "#d7dbe0";
const BELLY = "#eef1f4";
const DARK = "#2e343b";

/** Smoky-white fur with broken rosettes and solid spots, as on a snow leopard. */
function useFurTexture() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const x = c.getContext("2d")!;
    x.fillStyle = FUR;
    x.fillRect(0, 0, 512, 512);
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    x.strokeStyle = x.fillStyle = DARK;
    x.lineCap = "round";
    for (let i = 0; i < 70; i++) {
      const cx = rnd() * 512;
      const cy = rnd() * 512;
      if (rnd() < 0.35) {
        x.beginPath();
        x.arc(cx, cy, 3 + rnd() * 4, 0, Math.PI * 2);
        x.fill();
        continue;
      }
      const r = 9 + rnd() * 9;
      x.lineWidth = 3.5 + rnd() * 2;
      const parts = 3 + Math.floor(rnd() * 2);
      const start = rnd() * Math.PI * 2;
      for (let k = 0; k < parts; k++) {
        const a = start + (k * Math.PI * 2) / parts;
        x.beginPath();
        x.arc(cx, cy, r, a, a + ((Math.PI * 2) / parts) * 0.6);
        x.stroke();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

type Mats = {
  fur: THREE.Material;
  belly: THREE.Material;
  dark: THREE.Material;
  eye: THREE.Material;
};

const S = (r: number, w = 24, h = 18) => <sphereGeometry args={[r, w, h]} />;

/** Face built toward +z: wide skull, pale muzzle, pale green eyes that blink, short rounded ears. */
function Head({
  mats,
  eyes,
  ears,
}: {
  mats: Mats;
  eyes: React.RefObject<(THREE.Group | null)[]>;
  ears: React.RefObject<(THREE.Group | null)[]>;
}) {
  return (
    <group>
      <mesh scale={[1.12, 0.92, 1]} material={mats.fur} castShadow>
        {S(0.17)}
      </mesh>
      {/* cheeks and muzzle */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.06, -0.06, 0.1]} scale={[1, 0.8, 0.9]} material={mats.belly}>
          {S(0.065, 16, 12)}
        </mesh>
      ))}
      <mesh position={[0, -0.025, 0.155]} scale={[1, 0.7, 0.8]} material={mats.fur}>
        {S(0.05, 16, 12)}
      </mesh>
      <mesh position={[0, -0.03, 0.188]} scale={[1.2, 0.75, 0.7]} material={mats.dark}>
        {S(0.024, 12, 10)}
      </mesh>
      <mesh position={[0, -0.105, 0.115]} scale={[1, 0.5, 0.8]} material={mats.belly}>
        {S(0.045, 12, 10)}
      </mesh>
      {[-1, 1].map((s, i) => (
        <group key={s}>
          <group
            ref={(el) => {
              eyes.current[i] = el;
            }}
            position={[s * 0.065, 0.03, 0.135]}
          >
            <mesh scale={[1.25, 0.95, 0.6]} material={mats.eye}>
              {S(0.028, 16, 12)}
            </mesh>
            <mesh position={[0, 0, 0.014]} scale={[0.45, 1, 0.4]} material={mats.dark}>
              {S(0.016, 10, 8)}
            </mesh>
            {/* dark rim like eyeliner */}
            <mesh position={[0, 0.022, 0.002]} scale={[1.5, 0.35, 0.6]} material={mats.dark}>
              {S(0.024, 12, 8)}
            </mesh>
          </group>
          <group
            ref={(el) => {
              ears.current[i] = el;
            }}
            position={[s * 0.115, 0.12, -0.03]}
            rotation={[0, 0, -s * 0.35]}
          >
            <mesh scale={[1, 1, 0.45]} material={mats.fur} castShadow>
              {S(0.055, 14, 10)}
            </mesh>
            <mesh position={[0, 0.005, 0.012]} scale={[0.7, 0.75, 0.3]} material={mats.dark}>
              {S(0.055, 14, 10)}
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/** Thick tail lying on the ground, curling round to the front paws; the tip twitches. */
function Tail({ mats }: { mats: Mats }) {
  const joints = useRef<(THREE.Group | null)[]>([]);
  const N = 12;
  const seg = 0.1;
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    joints.current.forEach((j, i) => {
      if (!j || i < 7) return;
      j.rotation.x = -0.12 - Math.max(0, Math.sin(t * 1.7 - i * 0.5)) * 0.22;
      j.rotation.y = 0.32 + Math.sin(t * 2.3 - i * 0.6) * 0.12;
    });
  });
  let node: ReactNode = null;
  for (let i = N - 1; i >= 0; i--) {
    const r = 0.07 - i * 0.0015;
    const ringed = i > 8;
    node = (
      <group
        ref={(el) => {
          joints.current[i] = el;
        }}
        position={i === 0 ? [0, 0, 0] : [seg, 0, 0]}
        rotation={[0, i === 0 ? 0 : 0.3, 0]}
      >
        <mesh
          position={[seg / 2, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={ringed && i % 2 ? mats.dark : mats.fur}
          castShadow
        >
          <capsuleGeometry args={[r, seg, 4, 10]} />
        </mesh>
        {node}
      </group>
    );
  }
  return (
    <group position={[-0.18, 0.07, -0.3]} rotation={[0, Math.PI * 0.95, 0]}>
      {node}
    </group>
  );
}

/** Snow leopard sitting and watching the viewer: follows the cursor, blinks, twitches, swipes a paw on click. */
function Leopard({ motion }: { motion: boolean }) {
  const fur = useFurTexture();
  const mats = useMemo<Mats>(
    () => ({
      fur: new THREE.MeshStandardMaterial({ map: fur, roughness: 0.85 }),
      belly: new THREE.MeshStandardMaterial({ color: BELLY, roughness: 0.9 }),
      dark: new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.7 }),
      eye: new THREE.MeshStandardMaterial({ color: "#b9c99a", roughness: 0.15 }),
    }),
    [fur],
  );
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  const chest = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const paw = useRef<THREE.Group>(null);
  const eyes = useRef<(THREE.Group | null)[]>([]);
  const ears = useRef<(THREE.Group | null)[]>([]);
  const st = useRef({ blink: 3, ear: 2, earSide: 0, swipe: 0 });
  // follow the cursor anywhere on the page, not only over the canvas
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame(({ clock }, rawDt) => {
    const p = pointer.current;
    const dt = Math.min(rawDt, 1 / 30);
    const t = clock.getElapsedTime();
    const s = st.current;
    if (chest.current) chest.current.scale.setScalar(1 + (motion ? Math.sin(t * 1.6) * 0.012 : 0));
    if (head.current) {
      const yaw = motion ? THREE.MathUtils.clamp((p.x - 0.35) * 0.8, -0.6, 0.6) : 0;
      const pitch = motion ? THREE.MathUtils.clamp(-(p.y - 0.4) * 0.35, -0.3, 0.25) : 0;
      head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, yaw, 4, dt);
      head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, pitch, 4, dt);
      head.current.rotation.z = THREE.MathUtils.damp(
        head.current.rotation.z,
        -yaw * 0.15 + Math.sin(t * 0.4) * 0.04,
        3,
        dt,
      );
    }
    if (!motion) return;
    // blink every few seconds
    s.blink -= dt;
    const closing = s.blink < 0.14 && s.blink > 0 ? 0.12 : 1;
    if (s.blink < 0) s.blink = 2.5 + Math.random() * 3;
    eyes.current.forEach(
      (e) => e && (e.scale.y = THREE.MathUtils.damp(e.scale.y, closing, 30, dt)),
    );
    // an ear flicks now and then
    s.ear -= dt;
    if (s.ear < 0) {
      s.ear = 1.5 + Math.random() * 3;
      s.earSide = Math.random() < 0.5 ? 0 : 1;
    }
    ears.current.forEach((e, i) => {
      if (!e) return;
      const twitch = i === s.earSide && s.ear > 1.3 ? 0.5 : 0;
      e.rotation.x = THREE.MathUtils.damp(e.rotation.x, -twitch, 18, dt);
    });
    // paw swipe after a click
    if (paw.current) {
      s.swipe = Math.max(0, s.swipe - dt);
      const k = s.swipe > 0 ? Math.sin((1 - s.swipe / 0.9) * Math.PI) : 0;
      paw.current.rotation.x = -k * 1.2;
      paw.current.rotation.z = k * 0.35;
    }
  });

  const swipe = () => {
    if (motion && st.current.swipe === 0) st.current.swipe = 0.9;
  };

  return (
    <group
      onClick={swipe}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      {/* haunches and hind legs folded under */}
      <mesh position={[0, 0.3, -0.12]} scale={[1.15, 0.85, 1.05]} material={mats.fur} castShadow>
        {S(0.3)}
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh
            position={[s * 0.2, 0.2, -0.02]}
            scale={[0.6, 0.85, 1.25]}
            material={mats.fur}
            castShadow
          >
            {S(0.2)}
          </mesh>
          <mesh
            position={[s * 0.25, 0.04, 0.16]}
            scale={[0.85, 0.45, 1.6]}
            material={mats.belly}
            castShadow
          >
            {S(0.075, 16, 12)}
          </mesh>
        </group>
      ))}
      {/* upright torso and chest */}
      <group ref={chest} position={[0, 0.55, 0.04]}>
        <mesh rotation={[-0.35, 0, 0]} scale={[1, 1, 0.9]} material={mats.fur} castShadow>
          <capsuleGeometry args={[0.2, 0.34, 8, 20]} />
        </mesh>
        <mesh position={[0, 0.12, 0.12]} scale={[0.85, 1.1, 0.7]} material={mats.belly}>
          {S(0.16)}
        </mesh>
      </group>
      {/* front legs: straight, paws together */}
      {[-1, 1].map((s) => {
        const leg = (
          <>
            <mesh position={[0, -0.26, 0]} material={mats.fur} castShadow>
              <capsuleGeometry args={[0.065, 0.42, 6, 12]} />
            </mesh>
            <mesh
              position={[0, -0.53, 0.04]}
              scale={[1.1, 0.55, 1.4]}
              material={mats.belly}
              castShadow
            >
              {S(0.07, 16, 12)}
            </mesh>
          </>
        );
        return s > 0 ? (
          <group key={s} ref={paw} position={[s * 0.1, 0.6, 0.22]}>
            {leg}
          </group>
        ) : (
          <group key={s} position={[s * 0.1, 0.6, 0.22]}>
            {leg}
          </group>
        );
      })}
      {/* neck and head */}
      <mesh position={[0, 0.88, 0.1]} rotation={[0.5, 0, 0]} material={mats.fur} castShadow>
        <capsuleGeometry args={[0.13, 0.16, 6, 14]} />
      </mesh>
      <group ref={head} position={[0, 1.04, 0.17]}>
        <Head mats={mats} eyes={eyes} ears={ears} />
      </group>
      <Tail mats={mats} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} scale={[1.3, 0.9, 1]}>
        <circleGeometry args={[0.55, 40]} />
        <meshBasicMaterial color="#000" transparent opacity={0.35} depthWrite={false} />
      </mesh>
    </group>
  );
}

export default function LeopardStage({ label }: { label: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  return (
    <div ref={ref} className="h-full w-full" role="img" aria-label={label}>
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0.35, 0.85, 2.55], fov: 32 }}
        onCreated={({ camera }) => camera.lookAt(0, 0.58, 0)}
        gl={{ alpha: true, antialias: true }}
      >
        <hemisphereLight args={["#e6f2ff", "#0b1016", 1.3]} />
        <directionalLight position={[2, 4, 3]} intensity={2.2} />
        <directionalLight position={[-3, 1, -2]} intensity={1.4} color="#47a4e3" />
        <Leopard motion={!reduced} />
      </Canvas>
    </div>
  );
}
