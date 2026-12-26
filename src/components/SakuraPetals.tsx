"use client";

import type { RefObject } from "react";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { pseudoRandom, usePrefersReducedMotion } from "@/hooks";
import { PETALS } from "@/lib/constants";
import type { LandscapeObject } from "@/types";

interface PetalState {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  fallSpeed: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  scale: number;
  colorIndex: number;
  spawnSeed: number;
}

// Authentic Somei-Yoshino blush-ivory palette matching pohon_sakura.blend.
const PETAL_COLORS = ["#ffffff", "#fdf3f6", "#f6dde5", "#edd0dc"] as const;

function createCuppedPetalGeometry(): THREE.BufferGeometry {
  // Subtle cupped notched sakura petal silhouette matching sakura_tree.glb blossoms.
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.085, 0.05, 0.125, 0.17, 0.032, 0.25);
  shape.lineTo(0, 0.205);
  shape.lineTo(-0.032, 0.25);
  shape.bezierCurveTo(-0.125, 0.17, -0.085, 0.05, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Gentle dish cup curvature so tumbling petals catch sunlight naturally.
    const cupZ = (x * x) * 3.0 + (y - 0.12) * (y - 0.12) * 0.9;
    pos.setZ(i, cupZ);
  }
  geo.computeVertexNormals();
  return geo;
}

function createPetalTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Delicate pale-pink heart fading into soft ivory-white petal tip matching pohon_sakura.blend.
    const grad = ctx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0, "rgba(232, 180, 198, 0.96)");
    grad.addColorStop(0.4, "rgba(248, 224, 232, 0.95)");
    grad.addColorStop(0.82, "rgba(255, 248, 250, 0.94)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0.90)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Compute a realistic canopy spawn point inside the given rotated sakura_tree.glb crown.
function sampleCanopyPoint(
  tree: LandscapeObject,
  r1: number,
  r2: number,
  r3: number
): [number, number, number] {
  const s = tree.scale;
  const rotY = tree.rot ?? 0;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);

  // Local sakura_tree.glb canopy bounds (lifted above signs & camera eye level).
  const localX = (-5.2 + r1 * 9.4) * s;
  const localZ = (-4.8 + r2 * 9.8) * s;
  const localY = (5.2 + r3 * 4.7) * s;

  // Apply Blender-to-Three Y-axis rotation: (x', z') = (x*cos + z*sin, -x*sin + z*cos).
  const worldX = tree.pos[0] + localX * cos + localZ * sin;
  const worldZ = tree.pos[2] - localX * sin + localZ * cos;
  return [worldX, localY, worldZ];
}

function pickVisibleTree(
  trees: LandscapeObject[],
  viewerZ: number,
  seed: number
): LandscapeObject {
  const minZ = viewerZ - 56;
  const maxZ = viewerZ + 8;
  let visibleCount = 0;
  for (let i = 0; i < trees.length; i++) {
    const tz = trees[i].pos[2];
    if (tz >= minZ && tz <= maxZ) visibleCount++;
  }
  if (visibleCount === 0) {
    return trees[Math.floor(pseudoRandom(seed) * trees.length) % trees.length];
  }
  let target = Math.floor(pseudoRandom(seed) * visibleCount);
  for (let i = 0; i < trees.length; i++) {
    const tz = trees[i].pos[2];
    if (tz >= minZ && tz <= maxZ) {
      if (target === 0) return trees[i];
      target--;
    }
  }
  return trees[0];
}

export function SakuraPetals({
  isMobile,
  trees,
  scrollProgressRef,
  travel,
}: {
  isMobile: boolean;
  trees: LandscapeObject[];
  scrollProgressRef: RefObject<number>;
  travel: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = isMobile ? PETALS.MOBILE_COUNT : PETALS.DESKTOP_COUNT;

  const geometry = useMemo(() => createCuppedPetalGeometry(), []);
  const petalTexture = useMemo(() => createPetalTexture(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const prefersReducedMotion = usePrefersReducedMotion();
  const petalsRef = useRef<PetalState[]>([]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || trees.length === 0) return;

    const viewerZ = -(scrollProgressRef.current ?? 0) * travel;
    const stateList: PetalState[] = Array.from({ length: count }, (_, i) => {
      const r1 = pseudoRandom(i * 11.7 + 1.3);
      const r2 = pseudoRandom(i * 23.1 + 2.7);
      const r3 = pseudoRandom(i * 37.9 + 4.1);
      const r4 = pseudoRandom(i * 53.3 + 5.9);
      const r5 = pseudoRandom(i * 71.1 + 7.3);

      const host = pickVisibleTree(trees, viewerZ, i * 19.7 + 0.5);
      const [sx, sy, sz] = sampleCanopyPoint(host, r1, r2, r3);
      // Distribute initial fall progress across ground-to-canopy height so petals are already falling on frame 1.
      const startY = PETALS.MIN_Y + r4 * (sy - PETALS.MIN_Y);

      return {
        x: sx + (r5 - 0.5) * 1.4,
        y: startY,
        z: sz + (r4 - 0.5) * 1.4,
        rotX: r4 * Math.PI * 2,
        rotY: r5 * Math.PI * 2,
        rotZ: r1 * Math.PI * 2,
        fallSpeed: 0.65 + r2 * 0.75,
        swayAmp: 0.55 + r3 * 0.65,
        swayFreq: 1.1 + r4 * 1.3,
        swayPhase: r5 * Math.PI * 2,
        spinX: (r1 - 0.5) * 2.1,
        spinY: (r2 - 0.5) * 2.4,
        spinZ: (r3 - 0.5) * 1.9,
        scale: 0.58 + r4 * 0.62,
        colorIndex: Math.floor(r5 * PETAL_COLORS.length),
        spawnSeed: i + 1,
      };
    });
    petalsRef.current = stateList;

    const color = new THREE.Color();
    stateList.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rotX, p.rotY, p.rotZ);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      color.set(PETAL_COLORS[p.colorIndex]);
      mesh.setColorAt(i, color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, trees, scrollProgressRef, travel, dummy]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      petalTexture.dispose();
    };
  }, [geometry, petalTexture]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    const petals = petalsRef.current;
    if (
      !mesh ||
      petals.length === 0 ||
      trees.length === 0 ||
      prefersReducedMotion
    ) {
      return;
    }

    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const viewerZ = -(scrollProgressRef.current ?? 0) * travel;
    // Gentle breeze sweeping petals slowly across the road.
    const windX = 0.32 + Math.sin(elapsed * 0.25) * 0.22;

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.y -= p.fallSpeed * dt;
      // Fluttering pendulum drift characteristic of light sakura petals.
      p.x +=
        (windX + Math.sin(elapsed * p.swayFreq + p.swayPhase) * p.swayAmp) * dt;
      p.z += Math.cos(elapsed * p.swayFreq * 0.72 + p.swayPhase) * 0.35 * dt;

      p.rotX += p.spinX * dt;
      p.rotY += p.spinY * dt;
      p.rotZ += p.spinZ * dt;

      if (p.y < PETALS.MIN_Y || p.z > viewerZ + 12 || p.z < viewerZ - 64) {
        p.spawnSeed += 17.31;
        const host = pickVisibleTree(trees, viewerZ, p.spawnSeed);
        const r1 = pseudoRandom(p.spawnSeed * 3.17 + 0.3);
        const r2 = pseudoRandom(p.spawnSeed * 5.71 + 1.9);
        const r3 = pseudoRandom(p.spawnSeed * 8.13 + 4.1);
        const [sx, sy, sz] = sampleCanopyPoint(host, r1, r2, r3);
        p.x = sx;
        p.y = sy;
        p.z = sz;
      }

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rotX, p.rotY, p.rotZ);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  if (trees.length === 0) return null;

  return (
    <instancedMesh
      key={count}
      ref={meshRef}
      args={[geometry, undefined, count]}
      frustumCulled={false}
    >
      <meshBasicMaterial
        map={petalTexture}
        side={THREE.DoubleSide}
        transparent
        opacity={0.94}
      />
    </instancedMesh>
  );
}
