"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { Group, Mesh } from "three";
import type { Confidence } from "../../core/learning/types";
import type { ExperienceReadModel } from "../adapters/experience-parity-adapter";

const buildingLayout = [
  [-2.8, 0.55, -1.4, 1.05, 1.1],
  [-1.25, 0.8, -1.75, 0.9, 1.6],
  [0.35, 1.05, -1.5, 1.15, 2.1],
  [2.05, 0.65, -1.25, 1.25, 1.3],
  [-2.2, 0.7, 0.25, 1.2, 1.4],
  [-0.45, 0.5, 0.1, 1.4, 1.0],
  [1.35, 0.9, 0.15, 1.0, 1.8],
] as const;

const festivalLights = [
  [-2.6, 1.45, 1.1],
  [-1.5, 1.7, 1.2],
  [-0.3, 1.5, 1.1],
  [0.9, 1.75, 1.15],
  [2.1, 1.5, 1.05],
] as const;

interface SceneProps {
  readonly readModel: ExperienceReadModel;
  readonly reduceMotion: boolean;
  readonly confidence?: Confidence;
  readonly fractureSequence: boolean;
}

interface SignalCityCanvasProps extends SceneProps {
  readonly deterministicRendering: boolean;
  readonly sceneKey: string;
  readonly onSceneReady: (sceneKey: string) => void;
}

function SceneReadySignal({
  sceneKey,
  onSceneReady,
}: Pick<SignalCityCanvasProps, "sceneKey" | "onSceneReady">) {
  const renderedFrames = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    renderedFrames.current = 0;
    invalidate();
  }, [invalidate, sceneKey]);

  useFrame(() => {
    renderedFrames.current += 1;
    if (renderedFrames.current < 3) {
      invalidate();
      return;
    }
    if (renderedFrames.current === 3) onSceneReady(sceneKey);
  });

  return null;
}

function Building({
  position,
  width,
  height,
  activity,
}: {
  readonly position: readonly [number, number, number];
  readonly width: number;
  readonly height: number;
  readonly activity: number;
}) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, height, width]} />
        <meshPhysicalMaterial
          color="#132a3a"
          roughness={0.45}
          metalness={0.28}
          clearcoat={0.35}
        />
      </mesh>
      <mesh position={[0, 0.04, width / 2 + 0.006]}>
        <planeGeometry args={[width * 0.64, height * 0.68]} />
        <meshStandardMaterial
          color="#83edf2"
          emissive="#36c9da"
          emissiveIntensity={0.18 + activity * 1.2}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, height / 2 + 0.08, 0]}>
        <boxGeometry args={[width * 0.45, 0.08, width * 0.45]} />
        <meshStandardMaterial color="#bba8ff" emissive="#7157c8" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

function Coast({ active, reduceMotion }: { readonly active: boolean; readonly reduceMotion: boolean }) {
  const water = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!reduceMotion && water.current) {
      water.current.position.y = -0.09 + Math.sin(clock.elapsedTime * 0.7) * 0.025;
    }
  });
  return (
    <group>
      <mesh ref={water} position={[0, -0.09, 3.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.8, 3.3, 24, 8]} />
        <meshPhysicalMaterial
          color={active ? "#123f58" : "#1a303d"}
          emissive="#0b8294"
          emissiveIntensity={active ? 0.22 : 0.06}
          roughness={0.2}
          metalness={0.2}
          transparent
          opacity={0.88}
        />
      </mesh>
      <mesh position={[0, 0.015, 1.72]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.8, 0.13]} />
        <meshBasicMaterial color="#73e8ef" transparent opacity={active ? 0.75 : 0.22} />
      </mesh>
    </group>
  );
}

function CampaignLayer({ active }: { readonly active: boolean }) {
  if (!active) return null;
  return (
    <group position={[0, 0, 0.35]}>
      <mesh position={[-3.15, 1.42, -0.15]}>
        <boxGeometry args={[0.09, 2.6, 0.09]} />
        <meshStandardMaterial color="#47727c" metalness={0.7} />
      </mesh>
      <mesh position={[-3.15, 2.25, -0.1]} rotation={[0, 0.12, 0]}>
        <boxGeometry args={[1.25, 0.66, 0.08]} />
        <meshStandardMaterial color="#17284d" emissive="#795fe2" emissiveIntensity={1.15} />
      </mesh>
      <pointLight position={[-3.0, 2.05, 0.3]} color="#aa8cff" intensity={7} distance={3.5} />
    </group>
  );
}

function FestivalLayer({ active }: { readonly active: boolean }) {
  if (!active) return null;
  return (
    <group>
      {festivalLights.map(([x, y, z], index) => (
        <group key={index} position={[x, y, z]}>
          <mesh>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshStandardMaterial color="#ffad8d" emissive="#ff725f" emissiveIntensity={2.4} />
          </mesh>
          <pointLight color="#ff8f78" intensity={2.5} distance={1.25} />
        </group>
      ))}
    </group>
  );
}

function BeliefCore({ confidence }: { readonly confidence: Confidence }) {
  const core = useRef<Mesh>(null);
  const profile = {
    low: { scale: 0.7, opacity: 0.38 },
    medium: { scale: 0.9, opacity: 0.58 },
    high: { scale: 1.08, opacity: 0.82 },
  }[confidence];
  return (
    <group position={[0, 2.35, 0.2]} scale={profile.scale}>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshPhysicalMaterial
          color="#b9a1ff"
          emissive="#7359db"
          emissiveIntensity={1.15}
          transparent
          opacity={profile.opacity}
          roughness={0.18}
          metalness={0.3}
          transmission={0.15}
        />
      </mesh>
      <pointLight color="#9d82ff" intensity={7} distance={4} />
    </group>
  );
}

function BeliefOrbit({ readModel }: { readonly readModel: ExperienceReadModel }) {
  if (!readModel.constellation) return null;
  const positions = [
    [-1.35, 2.75, 0.1], [-0.5, 3.45, 0.15], [0.55, 3.45, 0.15], [1.4, 2.75, 0.1], [0, 2.25, 0.15],
  ] as const;
  return <group>
    {readModel.constellation.nodes.map((node, index) => {
      const position = positions[index]!;
      const evidence = node.status === "evidence";
      const claimed = node.status === "claimed";
      return <group key={node.id} position={position}>
        <mesh>
          <sphereGeometry args={[node.id === "sales" ? 0.22 : 0.14, 16, 16]} />
          <meshStandardMaterial
            color={evidence ? "#83edf2" : claimed ? "#bba8ff" : "#75838d"}
            emissive={evidence ? "#36c9da" : claimed ? "#7157c8" : "#253845"}
            emissiveIntensity={evidence ? 1.4 : 0.55}
          />
        </mesh>
        {evidence && <mesh position={[0, 0.28, 0]}>
          <octahedronGeometry args={[0.08]} />
          <meshStandardMaterial color="#ffad8d" emissive="#ff725f" emissiveIntensity={1.2} />
        </mesh>}
      </group>;
    })}
    {[-1.35, -0.5, 0.55, 1.4].map((x) => <mesh key={x} position={[x / 2, 2.58 + Math.abs(x) * 0.1, 0.12]} rotation={[0, 0, x * -0.48]}>
      <cylinderGeometry args={[0.012, 0.012, 1.25, 8]} />
      <meshBasicMaterial color="#6b8094" transparent opacity={0.5} />
    </mesh>)}
  </group>;
}

function WorldResponse({
  observationId,
  reduceMotion,
  children,
}: {
  readonly observationId: string;
  readonly reduceMotion: boolean;
  readonly children: React.ReactNode;
}) {
  const group = useRef<Group>(null);
  const startedAt = useRef<number | undefined>(undefined);
  useEffect(() => {
    startedAt.current = undefined;
  }, [observationId]);
  useFrame(({ clock }) => {
    if (!group.current || reduceMotion) return;
    startedAt.current ??= clock.elapsedTime;
    const progress = Math.min(1, clock.elapsedTime - startedAt.current);
    const eased = 1 - Math.pow(1 - progress, 3);
    group.current.scale.setScalar(0.96 + eased * 0.04);
  });
  return <group ref={group}>{children}</group>;
}

function FractureField({
  visible,
  animate,
  reduceMotion,
}: {
  readonly visible: boolean;
  readonly animate: boolean;
  readonly reduceMotion: boolean;
}) {
  const group = useRef<Group>(null);
  const startedAt = useRef<number | undefined>(undefined);
  useFrame(({ clock }) => {
    if (visible && animate && !reduceMotion && group.current) {
      startedAt.current ??= clock.elapsedTime;
      const progress = Math.min(1, (clock.elapsedTime - startedAt.current) / 2.4);
      group.current.rotation.y = Math.sin(progress * Math.PI) * 0.16;
    }
  });
  if (!visible) return null;
  return (
    <group ref={group} position={[0, 1.3, 0.3]}>
      {[-1.2, -0.55, 0.2, 0.9, 1.45].map((x, index) => (
        <mesh key={x} position={[x, Math.abs(x) * 0.25, index % 2 ? 0.35 : -0.15]} rotation={[0.3, x, 0.5]}>
          <tetrahedronGeometry args={[0.42 + index * 0.045]} />
          <meshStandardMaterial
            color="#ff8b79"
            emissive="#c83f39"
            emissiveIntensity={0.9}
            transparent
            opacity={0.78}
          />
        </mesh>
      ))}
      <pointLight color="#ff7667" intensity={12} distance={6} />
    </group>
  );
}

function SignalCityWorld({ readModel, reduceMotion, confidence, fractureSequence }: SceneProps) {
  const campaignActive = readModel.worldState.campaign === "on";
  const festivalActive = readModel.worldState.festival === "on";
  const coastalActive = readModel.worldState.district === "coastal";
  const beliefConfidence = confidence ?? readModel.initialBelief?.confidence;
  const city = useMemo(
    () =>
      buildingLayout.map(([x, y, z, width, height], index) => (
        <Building
          key={index}
          position={[x, y, z]}
          width={width}
          height={height}
          activity={readModel.activityRatio}
        />
      )),
    [readModel.activityRatio],
  );

  return (
    <>
      <color attach="background" args={["#07111c"]} />
      <fog attach="fog" args={["#07111c", 11, 24]} />
      <ambientLight intensity={0.72} color="#b7dce3" />
      <directionalLight
        castShadow
        position={[5, 9, 6]}
        intensity={2.2}
        color="#d6f8f5"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-4, 3, -3]} color="#7157d2" intensity={9} distance={10} />
      <WorldResponse observationId={readModel.worldObservation.observationId} reduceMotion={reduceMotion}>
        <mesh position={[0, -0.15, -0.3]} receiveShadow>
          <boxGeometry args={[8.6, 0.3, 4.2]} />
          <meshPhysicalMaterial color="#0c202c" roughness={0.62} metalness={0.28} />
        </mesh>
        <mesh position={[0, 0.012, 1.45]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8.1, 0.42]} />
          <meshStandardMaterial color="#1e3540" />
        </mesh>
        {city}
        <CampaignLayer active={campaignActive} />
        <FestivalLayer active={festivalActive} />
        <Coast active={coastalActive} reduceMotion={reduceMotion} />
        {beliefConfidence && <BeliefCore confidence={beliefConfidence} />}
        <BeliefOrbit readModel={readModel} />
      </WorldResponse>
      <FractureField
        visible={readModel.phase === "fracture"}
        animate={fractureSequence}
        reduceMotion={reduceMotion}
      />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        minPolarAngle={0.72}
        maxPolarAngle={1.18}
        minAzimuthAngle={-0.42}
        maxAzimuthAngle={0.42}
        target={[0, 0.7, 0]}
      />
    </>
  );
}

export function SignalCityCanvas(props: SignalCityCanvasProps) {
  const reduceSceneMotion = props.reduceMotion || props.deterministicRendering;
  return (
    <Canvas
      aria-hidden="true"
      dpr={1}
      frameloop={reduceSceneMotion ? "demand" : "always"}
      shadows
      camera={{
        position: props.readModel.phase === "fracture" ? [6.9, 5.35, 7.6] : [8.8, 7.2, 9.4],
        fov: 34,
        near: 0.1,
        far: 60,
      }}
      gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
    >
      <SignalCityWorld {...props} reduceMotion={reduceSceneMotion} />
      <SceneReadySignal sceneKey={props.sceneKey} onSceneReady={props.onSceneReady} />
    </Canvas>
  );
}
