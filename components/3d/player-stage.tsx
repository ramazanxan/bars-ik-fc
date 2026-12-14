"use client";

import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { cn } from "@/lib/utils";
import { Footballer } from "./footballer";
import { useInView, usePrefersReducedMotion } from "./use-in-view";

export type StagePlayer = { slug: string; name: string; number?: number | null };

/** WebGL stage with one footballer. Drag to turn; it pauses when off screen. */
export default function PlayerStage({
  player,
  label,
  className,
}: {
  player: StagePlayer;
  label: string;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();

  return (
    <div
      ref={ref}
      className={cn("h-full w-full touch-pan-y", className)}
      role="img"
      aria-label={label}
    >
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        shadows
        camera={{ position: [0, 1.0, 4.4], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <hemisphereLight args={["#cfe6ff", "#0b1016", 0.9]} />
        <directionalLight position={[2.5, 4, 3]} intensity={2.2} castShadow />
        <directionalLight position={[-2.5, 2.5, -3]} intensity={1.6} color="#47a4e3" />
        <Suspense fallback={null}>
          <Footballer
            key={player.slug}
            name={player.name}
            number={player.number}
            animateIn={!reduced}
          />
        </Suspense>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
          <ringGeometry args={[0.52, 0.535, 64]} />
          <meshBasicMaterial color="#47a4e3" transparent opacity={0.35} />
        </mesh>
        <ContactShadows position={[0, 0, 0]} opacity={0.55} scale={3} blur={2.4} far={2} />
        <OrbitControls
          target={[0, 0.88, 0]}
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 2.7}
          maxPolarAngle={Math.PI / 1.95}
          autoRotate={!reduced}
          autoRotateSpeed={1.1}
          enableDamping
        />
      </Canvas>
    </div>
  );
}
