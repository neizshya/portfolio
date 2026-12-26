"use client";
import type { RefObject } from "react";
import { useRef, useMemo, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { MotorcycleModel } from "./MotorcycleModel";
import { MilestoneSign } from "./MilestoneSign";
import { SakuraPetals } from "./SakuraPetals";
import Road from "./Road";
import * as THREE from "three";
import { Group } from "three";
import Landscape, { generateSakuraTrees } from "./landscape";
import { useViewport, useIsMobile, usePrefersReducedMotion } from "@/hooks";
import {
  CAMERA,
  LIGHTING,
  COLORS,
  ANIMATION,
  PERFORMANCE,
  SCENE_CONFIG,
  LANDSCAPE,
  getMilestoneDistance,
  getJourneyMetrics,
} from "@/lib/constants";
import type { ResumeItem, ScrollProgressProps } from "@/types";
import milestonesData from "@/data/milestones.json";

const milestones = milestonesData as ResumeItem[];

function Milestones({ items }: { items: ResumeItem[] }) {
  const { isMobile } = useViewport();

  return (
    <>
      {items.map((item, index) => (
        <MilestoneSign
          key={item.id ?? `milestone-${index}`}
          item={item}
          index={index}
          isMobile={isMobile}
          distance={getMilestoneDistance(index)}
        />
      ))}
    </>
  );
}

function JourneyCamera() {
  const { isMobile } = useViewport();
  const appliedModeRef = useRef<boolean | null>(null);

  useFrame((state) => {
    if (appliedModeRef.current === isMobile) return;
    appliedModeRef.current = isMobile;

    const config = isMobile ? CAMERA.MOBILE : CAMERA.DESKTOP;
    state.camera.position.z = config.Z;
    state.camera.position.y = config.Y;
    state.camera.lookAt(0, CAMERA.LOOK_Y, config.LOOK_Z);
    if (
      state.camera instanceof THREE.PerspectiveCamera &&
      state.camera.fov !== config.FOV
    ) {
      state.camera.fov = config.FOV;
      state.camera.updateProjectionMatrix();
    }
  });

  return null;
}

function BikeWrapper({
  worldZRef,
  reducedMotion,
}: {
  worldZRef: RefObject<number>;
  reducedMotion: boolean;
}) {
  const bikeRef = useRef<Group>(null);
  const prevZRef = useRef<number | null>(null);
  const pitchRef = useRef(0);

  useFrame((state, delta) => {
    if (!bikeRef.current) return;

    const z = worldZRef.current ?? 0;
    const prevZ = prevZRef.current ?? z;
    const dz = z - prevZ;
    prevZRef.current = z;

    if (reducedMotion) {
      bikeRef.current.position.z = 0;
      bikeRef.current.position.y = 0.02;
      bikeRef.current.rotation.x = 0;
      bikeRef.current.rotation.z = 0;
      return;
    }

    const dt = Math.min(Math.max(delta, 0.001), 0.05);
    const speed = dz / dt;
    const clampedSpeed = THREE.MathUtils.clamp(speed, -18, 18);

    // Subtle acceleration squat / braking dive and road suspension bounce tied to scroll velocity.
    const targetPitch = THREE.MathUtils.clamp(clampedSpeed * 0.0022, -0.032, 0.028);
    pitchRef.current = THREE.MathUtils.damp(pitchRef.current, targetPitch, 8, dt);

    const roadBounce = Math.sin(z * 4.5) * Math.min(0.012, Math.abs(clampedSpeed) * 0.0011);
    const speedSway = Math.sin(state.clock.elapsedTime * ANIMATION.BIKE_WOBBLE_SPEED) *
      (ANIMATION.BIKE_WOBBLE_AMOUNT * (0.4 + Math.min(1, Math.abs(clampedSpeed) / 10) * 0.8));

    bikeRef.current.position.z = 0;
    bikeRef.current.position.y = 0.02 + roadBounce;
    bikeRef.current.rotation.x = pitchRef.current;
    bikeRef.current.rotation.z = speedSway;
  });

  return (
    <group ref={bikeRef}>
      <Suspense fallback={<BikeFallback />}>
        <MotorcycleModel worldZRef={worldZRef} reducedMotion={reducedMotion} />
      </Suspense>
    </group>
  );
}

function BikeFallback() {
  return (
    <mesh position={[0, 0.5, 0]}>
      <boxGeometry args={[0.5, 0.5, 1.5]} />
      <meshStandardMaterial color="red" />
    </mesh>
  );
}

function WorldMover({
  scrollProgressRef,
  worldZRef,
  travel,
  reducedMotion,
  children,
}: {
  scrollProgressRef: RefObject<number>;
  worldZRef: RefObject<number>;
  travel: number;
  reducedMotion: boolean;
  children: React.ReactNode;
}) {
  const groupRef = useRef<Group>(null);
  const currentZ = useRef(0);
  const { invalidate } = useThree();

  useEffect(() => {
    if (!reducedMotion) return;
    const onScroll = () => invalidate();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reducedMotion, invalidate]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const normalizedProgress = Math.max(
      0,
      Math.min(1, scrollProgressRef.current ?? 0)
    );
    const targetZ = normalizedProgress * travel;
    const diff = targetZ - currentZ.current;

    if (Math.abs(diff) <= 0.001) {
      if (diff !== 0) {
        currentZ.current = targetZ;
        worldZRef.current = currentZ.current;
        groupRef.current.position.z = currentZ.current;
      }
      return;
    }

    if (reducedMotion) {
      currentZ.current = targetZ;
    } else {
      // Frame-rate-independent exponential damping prevents jitter across 60/120Hz displays.
      const dt = Math.min(delta, 0.05);
      currentZ.current = THREE.MathUtils.damp(
        currentZ.current,
        targetZ,
        7,
        dt
      );
      invalidate();
    }
    worldZRef.current = currentZ.current;
    groupRef.current.position.z = currentZ.current;
  });

  return <group ref={groupRef}>{children}</group>;
}

interface TouringSceneProps extends ScrollProgressProps {
  isActive: boolean;
  onReady?: () => void;
}

export default function TouringScene({
  scrollProgressRef,
  isActive,
  onReady,
}: TouringSceneProps) {
  const isMobile = useIsMobile();
  const prefersReducedMotion = usePrefersReducedMotion();
  const worldZRef = useRef(0);
  const shouldAnimate = isActive && !prefersReducedMotion;
  const { roadLength, travel, billboardDistance } = getJourneyMetrics(
    milestones.length
  );
  const trees = useMemo(() => {
    const length = roadLength + 20;
    const densityRatio = Math.max(1, roadLength / SCENE_CONFIG.ROAD_LENGTH);
    const treeCount = Math.round(LANDSCAPE.TREE_COUNT * densityRatio);
    return generateSakuraTrees(length, treeCount, isMobile, billboardDistance);
  }, [roadLength, isMobile, billboardDistance]);

  return (
    <div
      className="h-screen w-full"
      style={{ backgroundColor: COLORS.BACKGROUND }}
    >
      <Canvas
        shadows="basic"
        camera={{
          fov: isMobile ? CAMERA.MOBILE.FOV : CAMERA.DESKTOP.FOV,
          near: 0.5,
          far: 350,
        }}
        dpr={isMobile ? PERFORMANCE.MOBILE_DPR : PERFORMANCE.DESKTOP_DPR}
        performance={{ min: PERFORMANCE.MIN_PERFORMANCE }}
        frameloop={shouldAnimate ? "always" : "demand"}
        gl={{
          antialias: !isMobile,
          powerPreference: "high-performance",
          alpha: false,
          stencil: false,
          depth: true,
          preserveDrawingBuffer: false,
          failIfMajorPerformanceCaveat: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(COLORS.SKY_HORIZON);
          onReady?.();
        }}
      >
        <fog attach="fog" args={[COLORS.FOG, 50, 185]} />
        <Suspense fallback={null}>
          <JourneyCamera />
          <SunsetSky />
          <SceneLighting isMobile={isMobile} />
          <Environment resolution={64} frames={1} environmentIntensity={0.6}>
            <Lightformer
              form="ring"
              intensity={1.5}
              color="#ffb685"
              position={[0, 10, -10]}
              scale={20}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={0.9}
              color="#7a6898"
              position={[0, 15, 10]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[30, 30, 1]}
            />
          </Environment>

          <WorldMover
            scrollProgressRef={scrollProgressRef}
            worldZRef={worldZRef}
            travel={travel}
            reducedMotion={prefersReducedMotion}
          >
            <Landscape
              roadLength={roadLength}
              isMobile={isMobile}
              trees={trees}
              worldZRef={worldZRef}
            />
            <Road billboardDistance={billboardDistance} />
            <Milestones items={milestones} />
            <SakuraPetals
              isMobile={isMobile}
              trees={trees}
              scrollProgressRef={scrollProgressRef}
              travel={travel}
            />
          </WorldMover>

          <BikeWrapper
            worldZRef={worldZRef}
            reducedMotion={prefersReducedMotion}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

function SunsetSky() {
  const skyUniforms = useMemo(
    () => ({
      uHorizon: { value: new THREE.Color(COLORS.SKY_HORIZON) },
      uMid: { value: new THREE.Color(COLORS.SKY_MID) },
      uZenith: { value: new THREE.Color(COLORS.SKY_ZENITH) },
    }),
    []
  );

  return (
    <group>
      <mesh>
        <sphereGeometry args={[240, 16, 12]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
          uniforms={skyUniforms}
          vertexShader={`
            varying vec3 vWorldPos;
            void main() {
              vec4 worldPosition = modelMatrix * vec4(position, 1.0);
              vWorldPos = worldPosition.xyz;
              gl_Position = projectionMatrix * viewMatrix * worldPosition;
            }
          `}
          fragmentShader={`
            uniform vec3 uHorizon;
            uniform vec3 uMid;
            uniform vec3 uZenith;
            varying vec3 vWorldPos;
            void main() {
              float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
              vec3 lowToMid = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
              vec3 skyColor = mix(lowToMid, uZenith, smoothstep(0.22, 0.78, h));
              gl_FragColor = vec4(skyColor, 1.0);
            }
          `}
        />
      </mesh>

      <mesh position={[0, 15, -190]}>
        <circleGeometry args={[12, 32]} />
        <meshBasicMaterial color={COLORS.SUN_DISC} fog={false} />
      </mesh>
      <mesh position={[0, 15, -191]}>
        <circleGeometry args={[21, 32]} />
        <meshBasicMaterial
          color={COLORS.SUN_HALO}
          transparent
          opacity={0.32}
          fog={false}
        />
      </mesh>
    </group>
  );
}

function SceneLighting({ isMobile }: { isMobile: boolean }) {
  const shadowMapSize = isMobile
    ? LIGHTING.DIRECTIONAL.shadow.MOBILE
    : LIGHTING.DIRECTIONAL.shadow.DESKTOP;

  return (
    <>
      <ambientLight
        color={LIGHTING.AMBIENT_COLOR}
        intensity={LIGHTING.AMBIENT_INTENSITY}
      />
      <hemisphereLight
        args={[
          LIGHTING.HEMISPHERE.sky,
          LIGHTING.HEMISPHERE.ground,
          LIGHTING.HEMISPHERE.intensity,
        ]}
      />
      <directionalLight
        castShadow
        color={LIGHTING.DIRECTIONAL.color}
        position={LIGHTING.DIRECTIONAL.position}
        intensity={LIGHTING.DIRECTIONAL.intensity}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-camera-far={80}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      <directionalLight
        color={LIGHTING.SUN_RIM.color}
        position={LIGHTING.SUN_RIM.position}
        intensity={LIGHTING.SUN_RIM.intensity}
      />
    </>
  );
}
