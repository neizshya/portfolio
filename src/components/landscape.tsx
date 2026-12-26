"use client";
import type { RefObject } from "react";
import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { pseudoRandom } from "@/hooks";
import {
  SCENE_CONFIG,
  LANDSCAPE,
  COLORS,
  MILESTONE_LAYOUT,
} from "@/lib/constants";
import type {
  LandscapeObject,
  BuildingObject,
  BuildingVariant,
  SceneryData,
} from "@/types";

const SAKURA_TREE_MODEL_PATH = "/models/sakura_tree.glb";
const MACHIYA_MODEL_PATH = "/models/machiya.glb";
const PAGODA_MODEL_PATH = "/models/pagoda.glb";
const URBAN_MODEL_PATH = "/models/urban_building.glb";

function SakuraTreeInstance({
  source,
  scale,
  isMobile,
}: {
  source: THREE.Object3D;
  scale: number;
  isMobile: boolean;
}) {
  const instance = useMemo(() => {
    const cloned = source.clone();
    cloned.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const mats = Array.isArray(child.material)
        ? child.material
        : [child.material];

      let isBlossom = false;
      mats.forEach((mat) => {
        if (mat instanceof THREE.MeshStandardMaterial) {
          if (mat.name.includes("SakuraBlossom")) {
            isBlossom = true;
            mat.alphaTest = 0.38;
            mat.transparent = false;
            mat.depthWrite = true;
            mat.side = THREE.DoubleSide;
            mat.roughness = 0.85;
            mat.needsUpdate = true;
          }
        }
      });

      // Apply castShadow directly to each cloned instance (otherwise clone runs before useEffect!).
      child.castShadow = !isBlossom || !isMobile;
      child.receiveShadow = false;
    });
    return cloned;
  }, [source, isMobile]);

  return <primitive object={instance} scale={[scale, scale, scale]} />;
}

const CULL_NEAR_Z = 18;
const CULL_FAR_Z = -192;

function SakuraForest({
  trees,
  isMobile,
  groupRefs,
}: {
  trees: LandscapeObject[];
  isMobile: boolean;
  groupRefs: RefObject<(THREE.Group | null)[]>;
}) {
  const { scene } = useGLTF(SAKURA_TREE_MODEL_PATH);

  return (
    <group>
      {trees.map((tree, i) => (
        <group
          key={`sakura-${i}`}
          ref={(el) => {
            groupRefs.current[i] = el;
          }}
          position={tree.pos}
          rotation={[0, tree.rot ?? 0, 0]}
        >
          <SakuraTreeInstance
            source={scene}
            scale={tree.scale}
            isMobile={isMobile}
          />
        </group>
      ))}
    </group>
  );
}

const JapaneseBuilding = ({
  pos,
  scale,
  rot,
  variant,
  floors,
  machiyaScene,
  pagodaScene,
  urbanScene,
}: BuildingObject & {
  machiyaScene: THREE.Object3D;
  pagodaScene: THREE.Object3D;
  urbanScene: THREE.Object3D;
}) => {
  // Subtle height variation on urban buildings preserves skyline variety from floor count.
  const urbanYScale = variant === "urban" ? scale * (0.72 + floors * 0.14) : scale;
  const instance = useMemo(() => {
    const src =
      variant === "machiya"
        ? machiyaScene
        : variant === "pagoda"
          ? pagodaScene
          : urbanScene;
    return src.clone();
  }, [variant, machiyaScene, pagodaScene, urbanScene]);

  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <primitive object={instance} scale={[scale, urbanYScale, scale]} />
    </group>
  );
};

function GroundPlane({ roadLength }: { roadLength: number }) {
  const midpoint = -roadLength / 2;
  const groundSize = Math.max(LANDSCAPE.GROUND_SIZE, roadLength + 300);

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.1, midpoint]}
      receiveShadow
    >
      <planeGeometry args={[groundSize, groundSize]} />
      <meshStandardMaterial color={COLORS.GROUND} roughness={1} metalness={0} />
    </mesh>
  );
}

function isBlockingMilestoneSign(
  side: -1 | 1,
  z: number,
  isMobile: boolean
): boolean {
  const distAlongRoad = -z;
  const frontClear = isMobile ? 24 : 30;
  const backClear = 8;
  if (distAlongRoad < MILESTONE_LAYOUT.START_DISTANCE - frontClear) return false;
  const rel = distAlongRoad - MILESTONE_LAYOUT.START_DISTANCE;
  const nearestIndex = Math.round(rel / MILESTONE_LAYOUT.SPACING);
  if (nearestIndex < 0) return false;
  const signSide = nearestIndex % 2 === 0 ? -1 : 1;
  if (signSide !== side) return false;
  const signDist =
    MILESTONE_LAYOUT.START_DISTANCE + nearestIndex * MILESTONE_LAYOUT.SPACING;
  return (
    distAlongRoad >= signDist - frontClear &&
    distAlongRoad <= signDist + backClear
  );
}

export function generateSakuraTrees(
  length: number,
  count: number,
  isMobile: boolean,
  billboardDistance?: number
): LandscapeObject[] {
  const trees: LandscapeObject[] = [];
  const minDist = isMobile
    ? LANDSCAPE.TREE.MOBILE_MIN_DISTANCE
    : LANDSCAPE.TREE.MIN_DISTANCE;
  const maxDist = isMobile
    ? LANDSCAPE.TREE.MOBILE_MAX_DISTANCE
    : LANDSCAPE.TREE.MAX_DISTANCE;
  const perSide = Math.ceil(count / 2);
  const stepZ = length / perSide;

  for (let i = 0; i < count; i++) {
    const isLeft = i % 2 === 0;
    const side: -1 | 1 = isLeft ? -1 : 1;
    const sideIndex = Math.floor(i / 2);

    const r1 = pseudoRandom(i * 13.5 + 1.1);
    const r2 = pseudoRandom(i * 42.1 + 2.3);
    const r3 = pseudoRandom(i * 7.8 + 3.7);
    const r4 = pseudoRandom(i * 19.3 + 4.1);

    // Line the roadside evenly starting just ahead of the biker.
    const z = 1 - sideIndex * stepZ - (r1 - 0.5) * (stepZ * 0.45);
    const distAlongRoad = -z;
    let xDist = minDist + r3 * (maxDist - minDist);

    // Push trunks behind a sign if they fall inside its camera viewing corridor.
    if (isBlockingMilestoneSign(side, z, isMobile)) {
      const clearOffset = isMobile
        ? LANDSCAPE.TREE.MOBILE_SIGN_CLEAR_OFFSET
        : LANDSCAPE.TREE.SIGN_CLEAR_OFFSET;
      xDist = clearOffset + r3 * 2.0;
    }

    // Keep the end billboard face unobstructed.
    if (
      billboardDistance !== undefined &&
      distAlongRoad >= billboardDistance - 16 &&
      distAlongRoad <= billboardDistance + 4
    ) {
      xDist = Math.max(xDist, 11.5 + r3 * 2.0);
    }

    const scale =
      LANDSCAPE.TREE.MIN_SCALE +
      r2 * (LANDSCAPE.TREE.MAX_SCALE - LANDSCAPE.TREE.MIN_SCALE);
    const rot = (isLeft ? 0 : Math.PI) + (r4 - 0.5) * 0.55;

    trees.push({
      pos: [side * xDist, 0, z],
      scale,
      rot,
    });
  }

  return trees;
}

function generateJapaneseBuildings(
  length: number,
  count: number
): BuildingObject[] {
  const buildings: BuildingObject[] = [];
  const perSide = Math.ceil(count / 2);
  const stepZ = length / perSide;

  for (let i = 0; i < count; i++) {
    const isLeft = i % 2 === 0;
    const sideIndex = Math.floor(i / 2);
    const idx = i + 100;

    const r1 = pseudoRandom(idx * 22.4);
    const r2 = pseudoRandom(idx * 5.9);
    const r3 = pseudoRandom(idx * 99.1);
    const r4 = pseudoRandom(idx * 31.7);

    const z = 14 - sideIndex * stepZ - r1 * (stepZ * 0.45);
    const xBase = isLeft ? -1 : 1;
    const x =
      xBase *
      (LANDSCAPE.BUILDING.MIN_DISTANCE +
        r3 *
          (LANDSCAPE.BUILDING.MAX_DISTANCE - LANDSCAPE.BUILDING.MIN_DISTANCE));

    const variant: BuildingVariant =
      r2 < 0.45 ? "machiya" : r2 < 0.65 ? "pagoda" : "urban";
    const scale =
      LANDSCAPE.BUILDING.MIN_SCALE +
      r4 * (LANDSCAPE.BUILDING.MAX_SCALE - LANDSCAPE.BUILDING.MIN_SCALE);
    const floors = 2 + Math.floor(r1 * 3);
    const rot = isLeft ? Math.PI / 2 : -Math.PI / 2;

    buildings.push({
      pos: [x, 0, z],
      scale,
      rot,
      variant,
      floors,
    });
  }

  return buildings;
}

export default function Landscape({
  roadLength = SCENE_CONFIG.ROAD_LENGTH,
  isMobile = false,
  trees,
  worldZRef,
}: {
  roadLength?: number;
  isMobile?: boolean;
  trees: LandscapeObject[];
  worldZRef?: RefObject<number>;
}) {
  const scenery: Pick<SceneryData, "buildings"> = useMemo(() => {
    const length = roadLength + 20;
    const densityRatio = Math.max(1, roadLength / SCENE_CONFIG.ROAD_LENGTH);
    const buildingCount = Math.round(LANDSCAPE.BUILDING_COUNT * densityRatio);

    return {
      buildings: generateJapaneseBuildings(length, buildingCount),
    };
  }, [roadLength]);

  const { scene: machiyaScene } = useGLTF(MACHIYA_MODEL_PATH);
  const { scene: pagodaScene } = useGLTF(PAGODA_MODEL_PATH);
  const { scene: urbanScene } = useGLTF(URBAN_MODEL_PATH);

  const treeGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const buildingGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const lastCullZRef = useRef<number | null>(null);

  // Hide trees and buildings strictly behind the camera or past fog far plane to skip draw calls.
  useFrame(() => {
    const worldZ = worldZRef?.current ?? 0;
    if (
      lastCullZRef.current !== null &&
      Math.abs(worldZ - lastCullZRef.current) < 4
    ) {
      return;
    }
    lastCullZRef.current = worldZ;

    for (let i = 0; i < trees.length; i++) {
      const grp = treeGroupRefs.current[i];
      if (!grp) continue;
      const viewZ = trees[i].pos[2] + worldZ;
      grp.visible = viewZ >= CULL_FAR_Z && viewZ <= CULL_NEAR_Z;
    }
    for (let i = 0; i < scenery.buildings.length; i++) {
      const grp = buildingGroupRefs.current[i];
      if (!grp) continue;
      const viewZ = scenery.buildings[i].pos[2] + worldZ;
      grp.visible = viewZ >= CULL_FAR_Z && viewZ <= CULL_NEAR_Z;
    }
  });

  return (
    <group>
      <GroundPlane roadLength={roadLength} />

      <SakuraForest
        trees={trees}
        isMobile={isMobile}
        groupRefs={treeGroupRefs}
      />

      {scenery.buildings.map((data, i) => (
        <group
          key={`building-${i}`}
          ref={(el) => {
            buildingGroupRefs.current[i] = el;
          }}
        >
          <JapaneseBuilding
            {...data}
            machiyaScene={machiyaScene}
            pagodaScene={pagodaScene}
            urbanScene={urbanScene}
          />
        </group>
      ))}
    </group>
  );
}

useGLTF.preload(SAKURA_TREE_MODEL_PATH);
useGLTF.preload(MACHIYA_MODEL_PATH);
useGLTF.preload(PAGODA_MODEL_PATH);
useGLTF.preload(URBAN_MODEL_PATH);
