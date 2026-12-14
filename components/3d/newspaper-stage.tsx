"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInView, usePrefersReducedMotion } from "./use-in-view";

const W = 1.3; // page width
const H = 1.75; // page height
const SEGS = 32;

/** A club paper page: masthead, a photo with the crest, columns of text. */
function drawPage(variant: number, crest: HTMLImageElement | null, headline: string) {
  const c = document.createElement("canvas");
  // drawn in 520×700 units at double resolution, so text stays sharp at an angle
  c.width = 1040;
  c.height = 1400;
  const x = c.getContext("2d")!;
  x.scale(2, 2);
  x.fillStyle = "#ece9e2";
  x.fillRect(0, 0, 520, 700);
  x.fillStyle = "#0b1016";
  x.font = "800 64px 'Roboto Condensed', 'Arial Narrow', sans-serif";
  x.textBaseline = "top";
  if (variant === 0) {
    x.fillText("БАРС", 28, 24);
    x.font = "600 18px 'Arial', sans-serif";
    x.fillStyle = "#3a4552";
    x.fillText("ИССЫК-КУЛЬ · КАРАКОЛ", 30, 92);
    x.fillStyle = "#0b1016";
    x.fillRect(28, 122, 464, 4);
  } else {
    x.fillRect(28, 28, 464, 3);
  }
  // photo block
  const py = variant === 0 ? 146 : 50;
  const ph = variant === 1 ? 220 : 250;
  const grad = x.createLinearGradient(0, py, 0, py + ph);
  grad.addColorStop(0, variant === 2 ? "#1d5a3a" : "#47a4e3");
  grad.addColorStop(1, variant === 2 ? "#123a26" : "#142235");
  x.fillStyle = grad;
  x.fillRect(28, py, 464, ph);
  if (crest && variant !== 2) {
    const s = ph * 0.78;
    x.drawImage(crest, 260 - s / 2, py + (ph - s) / 2, s, s);
  }
  if (variant === 2) {
    x.strokeStyle = "rgba(255,255,255,0.8)";
    x.lineWidth = 4;
    x.beginPath();
    x.arc(260, py + ph / 2, 60, 0, Math.PI * 2);
    x.moveTo(260, py);
    x.lineTo(260, py + ph);
    x.stroke();
    x.fillStyle = "#fff";
    x.font = "800 90px 'Roboto Condensed', 'Arial Narrow', sans-serif";
    x.textAlign = "center";
    x.fillText("2:1", 260, py + ph / 2 - 45);
    x.textAlign = "left";
  }
  // headline bars and text columns
  let y = py + ph + 22;
  x.fillStyle = "#0b1016";
  x.font = "700 30px 'Roboto Condensed', 'Arial Narrow', sans-serif";
  const words = headline.split(" ");
  let line = "";
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (x.measureText(test).width > 464 && line) {
      x.fillText(line, 28, y);
      y += 34;
      line = word;
      if (++lines === 2) break;
    } else line = test;
  }
  if (lines < 2 && line) {
    x.fillText(line, 28, y);
    y += 34;
  }
  y += 14;
  x.fillStyle = "#8b939c";
  for (let col = 0; col < 2; col++) {
    for (let i = 0; y + i * 16 < 680; i++) {
      const len = 200 - ((i * 37 + col * 13 + variant * 7) % 60);
      x.fillRect(28 + col * 240, y + i * 16, len, 7);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

function usePages(headlines: string[]) {
  const [crest, setCrest] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => setCrest(img);
    img.src = "/brand/bars-crest-1024.webp";
  }, []);
  const pages = useMemo(
    () =>
      [0, 1, 2, 3].map((v) =>
        drawPage(v % 3, crest, headlines[v % Math.max(headlines.length, 1)] ?? "ФК «Барс»"),
      ),
    [crest, headlines],
  );
  useEffect(() => () => pages.forEach((p) => p.dispose()), [pages]);
  // the back of the turning page is seen from behind: mirror its texture so text reads normally
  const mirrored = useMemo(
    () =>
      pages.map((p) => {
        const m = p.clone();
        m.wrapS = THREE.RepeatWrapping;
        m.repeat.x = -1;
        m.offset.x = 1;
        m.needsUpdate = true;
        return m;
      }),
    [pages],
  );
  useEffect(() => () => mirrored.forEach((p) => p.dispose()), [mirrored]);
  return { pages, mirrored };
}

/** Bends a page around the spine: angle θ from 0 (lying right) to π (lying left), trailing edge lags. */
function bend(geo: THREE.PlaneGeometry, theta: number) {
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  const lag = Math.sin(theta) * 0.9;
  const cols = SEGS + 1;
  const step = W / SEGS;
  const xs = new Float32Array(cols);
  const zs = new Float32Array(cols);
  let px = 0;
  let pz = 0;
  for (let i = 0; i < cols; i++) {
    xs[i] = px;
    zs[i] = pz;
    const u = i / SEGS;
    const a = theta - lag * u;
    px += Math.cos(a) * step;
    pz += Math.sin(a) * step;
  }
  for (let v = 0; v < pos.count; v++) {
    const i = v % cols;
    pos.setX(v, xs[i]);
    pos.setZ(v, zs[i] + 0.004);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

function Paper({ motion, headlines }: { motion: boolean; headlines: string[] }) {
  const { pages, mirrored } = usePages(headlines);
  const group = useRef<THREE.Group>(null);
  const flip = useMemo(() => {
    const g = new THREE.PlaneGeometry(W, H, SEGS, 1);
    g.translate(W / 2, 0, 0);
    return g;
  }, []);
  const flat = useMemo(() => {
    const g = new THREE.PlaneGeometry(W, H);
    return g;
  }, []);
  useEffect(
    () => () => {
      flip.dispose();
      flat.dispose();
    },
    [flip, flat],
  );
  const front = useRef<THREE.MeshStandardMaterial>(null);
  const back = useRef<THREE.MeshStandardMaterial>(null);
  const right = useRef<THREE.MeshStandardMaterial>(null);
  const left = useRef<THREE.MeshStandardMaterial>(null);
  const state = useRef({ t: 0, n: 0 });

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const s = state.current;
    const CYCLE = 3.6;
    const TURN = 1.4;
    if (motion) s.t += dt;
    if (s.t > CYCLE) {
      s.t -= CYCLE;
      s.n = (s.n + 1) % pages.length;
    }
    const k = THREE.MathUtils.clamp((s.t - (CYCLE - TURN)) / TURN, 0, 1);
    const eased = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    bend(flip, eased * Math.PI);
    const n = s.n;
    const at = (i: number) => pages[(n + i) % pages.length];
    if (right.current && right.current.map !== at(1)) {
      right.current.map = at(1);
      right.current.needsUpdate = true;
    }
    if (front.current && front.current.map !== at(0)) {
      front.current.map = at(0);
      front.current.needsUpdate = true;
    }
    const backTex = mirrored[(n + 3) % mirrored.length];
    if (back.current && back.current.map !== backTex) {
      back.current.map = backTex;
      back.current.needsUpdate = true;
    }
    if (left.current && left.current.map !== at(3)) {
      left.current.map = at(3);
      left.current.needsUpdate = true;
    }
    const g = group.current;
    if (g && motion) {
      const t = performance.now() / 1000;
      g.position.y = Math.sin(t * 0.8) * 0.05;
      g.rotation.y = -0.28 + Math.sin(t * 0.35) * 0.08;
      g.rotation.z = Math.sin(t * 0.5) * 0.03;
    }
  });

  return (
    <group ref={group} rotation={[-0.62, -0.28, 0.06]}>
      {/* page stacks give the paper some body */}
      <mesh position={[-W / 2, 0, -0.03]}>
        <boxGeometry args={[W * 0.99, H * 0.99, 0.055]} />
        <meshStandardMaterial color="#d9d5cc" roughness={0.95} />
      </mesh>
      <mesh position={[W / 2, 0, -0.03]}>
        <boxGeometry args={[W * 0.99, H * 0.99, 0.055]} />
        <meshStandardMaterial color="#d9d5cc" roughness={0.95} />
      </mesh>
      {/* left page */}
      <mesh geometry={flat} position={[-W / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial ref={left} map={pages[3]} roughness={0.9} />
      </mesh>
      {/* right page */}
      <mesh geometry={flat} position={[W / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial ref={right} map={pages[1]} roughness={0.9} />
      </mesh>
      {/* turning page: front shows the current page, back the one landing on the left */}
      <mesh geometry={flip} castShadow>
        <meshStandardMaterial ref={front} map={pages[0]} roughness={0.9} side={THREE.FrontSide} />
      </mesh>
      <mesh geometry={flip}>
        <meshStandardMaterial ref={back} map={mirrored[3]} roughness={0.9} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

export default function NewspaperStage({
  label,
  headlines = [],
}: {
  label: string;
  headlines?: string[];
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  return (
    <div ref={ref} className="h-full w-full" role="img" aria-label={label}>
      <Canvas
        shadows
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.1, 3.5], fov: 38 }}
        gl={{ alpha: true, antialias: true }}
      >
        <hemisphereLight args={["#e6f2ff", "#0b1016", 1.4]} />
        <directionalLight position={[1.5, 3, 3]} intensity={2} castShadow />
        <directionalLight position={[-3, 1, -2]} intensity={0.8} color="#47a4e3" />
        <Paper motion={!reduced} headlines={headlines} />
      </Canvas>
    </div>
  );
}
