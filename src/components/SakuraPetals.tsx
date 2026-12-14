"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { pseudoRandom } from "@/hooks";
import { PETALS } from "@/lib/constants";

interface PetalState {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  fallSpeed: number;
  driftSpeed: number;
  swayFreq: number;
  swayPhase: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  scale: number;
  colorIndex: number;
}

function createPetalGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.08, 0.05, 0.12, 0.18, 0.03, 0.25);
  shape.lineTo(0, 0.21);
  shape.lineTo(-0.03, 0.25);
  shape.bezierCurveTo(-0.12, 0.18, -0.08, 0.05, 0, 0);
  return new THREE.ShapeGeometry(shape, 4);
}

export function SakuraPetals({ isMobile }: { isMobile: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = isMobile ? PETALS.MOBILE_COUNT : PETALS.DESKTOP_COUNT;

  const geometry = useMemo(() => createPetalGeometry(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const reducedMotionRef = useRef(false);
  const petalsRef = useRef<PetalState[]>([]);

  const initialPetals = useMemo<PetalState[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const r1 = pseudoRandom(i * 11.7 + 1.3);
      const r2 = pseudoRandom(i * 23.1 + 2.7);
      const r3 = pseudoRandom(i * 37.9 + 4.1);
      const r4 = pseudoRandom(i * 53.3 + 5.9);
      const r5 = pseudoRandom(i * 71.1 + 7.3);

      return {
        x: (r1 - 0.5) * PETALS.SPREAD_X,
        y: PETALS.MIN_Y + r2 * (PETALS.MAX_Y - PETALS.MIN_Y),
        z: 10 - r3 * PETALS.SPREAD_Z,
        rotX: r4 * Math.PI * 2,
        rotY: r5 * Math.PI * 2,
        rotZ: r1 * Math.PI * 2,
        fallSpeed: 0.75 + r2 * 0.9,
        driftSpeed: 0.45 + r3 * 0.65,
        swayFreq: 0.8 + r4 * 1.4,
        swayPhase: r5 * Math.PI * 2,
        spinX: (r1 - 0.5) * 1.8,
        spinY: (r2 - 0.5) * 2.0,
        spinZ: (r3 - 0.5) * 1.6,
        scale: 0.65 + r4 * 0.8,
        colorIndex: Math.floor(r5 * PETALS.COLORS.length),
      };
    });
  }, [count]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = media.matches;

    const onChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const stateList = initialPetals.map((p) => ({ ...p }));
    petalsRef.current = stateList;

    const color = new THREE.Color();
    stateList.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rotX, p.rotY, p.rotZ);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      color.set(PETALS.COLORS[p.colorIndex]);
      mesh.setColorAt(i, color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [initialPetals, dummy]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    const petals = petalsRef.current;
    if (!mesh || petals.length === 0 || reducedMotionRef.current) return;

    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const halfX = PETALS.SPREAD_X / 2;

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.y -= p.fallSpeed * dt;
      p.x +=
        (p.driftSpeed + Math.sin(elapsed * p.swayFreq + p.swayPhase) * 0.6) *
        dt;
      p.z += Math.cos(elapsed * p.swayFreq * 0.7 + p.swayPhase) * 0.25 * dt;

      p.rotX += p.spinX * dt;
      p.rotY += p.spinY * dt;
      p.rotZ += p.spinZ * dt;

      if (p.y < PETALS.MIN_Y) {
        p.y = PETALS.MAX_Y;
        p.x = ((i * 7.31) % PETALS.SPREAD_X) - halfX;
      }
      if (p.x > halfX) {
        p.x = -halfX;
      } else if (p.x < -halfX) {
        p.x = halfX;
      }

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rotX, p.rotY, p.rotZ);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, count]}
      frustumCulled={false}
    >
      <meshStandardMaterial
        roughness={0.65}
        metalness={0}
        side={THREE.DoubleSide}
        transparent
        opacity={0.92}
      />
    </instancedMesh>
  );
}
