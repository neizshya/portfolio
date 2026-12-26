"use client";

import type { RefObject } from "react";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

const MOTORCYCLE_MODEL_PATH = "/models/motorcycle.glb?v=2";
const BIKE_SCALE = 1.35;
const REAR_WHEEL_RADIUS = 0.227 * BIKE_SCALE;
const FRONT_WHEEL_RADIUS = 0.211 * BIKE_SCALE;

// Measured directly from the outer rear brake-light slot on motorcycle.glb (z=0.684, y=0.607 in Blender units).
const TAILLIGHT_POS: [number, number, number] = [
  0,
  0.607 * BIKE_SCALE,
  0.692 * BIKE_SCALE,
];

function createTaillightGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      1,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(255, 190, 175, 0.95)");
    grad.addColorStop(0.22, "rgba(255, 55, 38, 0.85)");
    grad.addColorStop(0.55, "rgba(255, 22, 16, 0.28)");
    grad.addColorStop(1, "rgba(255, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

type MotorcycleModelProps = ThreeElements["group"] & {
  worldZRef?: RefObject<number>;
  reducedMotion?: boolean;
};

export function MotorcycleModel({
  worldZRef,
  reducedMotion = false,
  ...props
}: MotorcycleModelProps) {
  const { scene } = useGLTF(MOTORCYCLE_MODEL_PATH);
  const rearWheelRef = useRef<THREE.Object3D | null>(null);
  const frontWheelRef = useRef<THREE.Object3D | null>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const haloMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const prevZRef = useRef<number | null>(null);
  const glowTexture = useMemo(() => createTaillightGlowTexture(), []);

  useEffect(() => {
    rearWheelRef.current = null;
    frontWheelRef.current = null;

    scene.traverse((child) => {
      if (child.name.startsWith("WheelRear")) {
        rearWheelRef.current = child;
      } else if (child.name.startsWith("WheelFront")) {
        frontWheelRef.current = child;
      }

      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
      child.frustumCulled = true;

      const mats = Array.isArray(child.material)
        ? child.material
        : [child.material];
      mats.forEach((mat) => {
        if (!(mat instanceof THREE.MeshStandardMaterial)) return;
        if (mat.map) {
          mat.map.anisotropy = 4;
          mat.map.generateMipmaps = true;
        }
      });
    });
  }, [scene]);

  useEffect(() => {
    return () => {
      glowTexture.dispose();
    };
  }, [glowTexture]);

  useFrame((_, delta) => {
    const z = worldZRef?.current ?? 0;
    if (prevZRef.current === null) {
      prevZRef.current = z;
      return;
    }

    const dz = z - prevZRef.current;
    prevZRef.current = z;

    if (dz !== 0) {
      // Bike faces -Z in Three.js; negative X rotation rolls the top of the wheel forward (-Z).
      if (rearWheelRef.current) {
        rearWheelRef.current.rotation.x -= dz / REAR_WHEEL_RADIUS;
      }
      if (frontWheelRef.current) {
        frontWheelRef.current.rotation.x -= dz / FRONT_WHEEL_RADIUS;
      }
    }

    const dt = Math.min(Math.max(delta, 0.001), 0.05);
    const velocity = dz / dt;
    const isBraking = velocity < -0.5;
    const targetOpacity = isBraking ? 0.96 : 0.62;
    const targetScale = isBraking ? 1.45 : 1.0;

    if (haloMatRef.current) {
      haloMatRef.current.opacity = reducedMotion
        ? targetOpacity
        : THREE.MathUtils.damp(haloMatRef.current.opacity, targetOpacity, 10, dt);
    }
    if (haloRef.current) {
      const next = reducedMotion
        ? targetScale
        : THREE.MathUtils.damp(haloRef.current.scale.x, targetScale, 10, dt);
      haloRef.current.scale.set(next, next, 1);
    }
  });

  return (
    <group {...props}>
      <primitive object={scene} scale={props.scale ?? BIKE_SCALE} />
      {/* Flush LED brake-light strip on exact outer tail cowl slot */}
      <mesh position={TAILLIGHT_POS}>
        <boxGeometry args={[0.115, 0.03, 0.018]} />
        <meshBasicMaterial color="#ff3b2f" toneMapped={false} />
      </mesh>
      {/* Additive halo glow locked to taillight (zero spill onto tire tread) */}
      <mesh
        ref={haloRef}
        position={[TAILLIGHT_POS[0], TAILLIGHT_POS[1], TAILLIGHT_POS[2] + 0.014]}
      >
        <planeGeometry args={[0.42, 0.24]} />
        <meshBasicMaterial
          ref={haloMatRef}
          map={glowTexture}
          transparent
          opacity={0.62}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

useGLTF.preload(MOTORCYCLE_MODEL_PATH);
