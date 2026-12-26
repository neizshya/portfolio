"use client";
import React, { useEffect, useMemo } from "react";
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

function GlbInstance({
  source,
  scale,
}: {
  source: THREE.Object3D;
  scale: number;
}) {
  // Clone shares underlying GPU geometries/materials while keeping independent transforms.
  const instance = useMemo(() => source.clone(), [source]);
  return <primitive object={instance} scale={[scale, scale, scale]} />;
}

function SakuraForest({
  trees,
  isMobile,
}: {
  trees: LandscapeObject[];
  isMobile: boolean;
}) {
  const { scene } = useGLTF(SAKURA_TREE_MODEL_PATH);

  useEffect(() => {
    scene.traverse((child) => {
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

      child.castShadow = isBlossom ? !isMobile : true;
      child.receiveShadow = true;
    });
  }, [scene, isMobile]);

  return (
    <group>
      {trees.map((tree, i) => (
        <group
          key={`sakura-${i}`}
          position={tree.pos}
          rotation={[0, tree.rot ?? 0, 0]}
        >
          <GlbInstance source={scene} scale={tree.scale} />
        </group>
      ))}
    </group>
  );
}

interface BuildingAssets {
  boxGeo: THREE.BoxGeometry;
  planeGeo: THREE.PlaneGeometry;
  roofMat: THREE.MeshStandardMaterial;
  concreteMat: THREE.MeshStandardMaterial;
  signMat: THREE.MeshStandardMaterial;
  windowLitSoftMat: THREE.MeshStandardMaterial;
  windowDarkMat: THREE.MeshStandardMaterial;
}

function createBuildingAssets(): BuildingAssets {
  return {
    boxGeo: new THREE.BoxGeometry(1, 1, 1),
    planeGeo: new THREE.PlaneGeometry(1, 1),
    roofMat: new THREE.MeshStandardMaterial({
      color: COLORS.BUILDING_ROOF,
      roughness: 0.78,
    }),
    concreteMat: new THREE.MeshStandardMaterial({
      color: COLORS.BUILDING_CONCRETE,
      roughness: 0.88,
    }),
    signMat: new THREE.MeshStandardMaterial({
      color: COLORS.BUILDING_VERMILION,
      emissive: COLORS.BUILDING_VERMILION,
      emissiveIntensity: 0.25,
      roughness: 0.5,
    }),
    windowLitSoftMat: new THREE.MeshStandardMaterial({
      color: COLORS.BUILDING_WINDOW_LIT,
      emissive: COLORS.BUILDING_WINDOW_LIT,
      emissiveIntensity: 0.35,
    }),
    windowDarkMat: new THREE.MeshStandardMaterial({
      color: COLORS.BUILDING_WINDOW_DARK,
    }),
  };
}

function disposeBuildingAssets(assets: BuildingAssets) {
  assets.boxGeo.dispose();
  assets.planeGeo.dispose();
  assets.roofMat.dispose();
  assets.concreteMat.dispose();
  assets.signMat.dispose();
  assets.windowLitSoftMat.dispose();
  assets.windowDarkMat.dispose();
}

function UrbanBuilding({
  scale,
  floors,
  assets,
}: {
  scale: number;
  floors: number;
  assets: BuildingAssets;
}) {
  const floorHeight = 2.1;
  const totalHeight = floors * floorHeight;
  const width = 4.6;
  const depth = 4.2;

  return (
    <group scale={[scale, scale, scale]}>
      <mesh
        position={[0, totalHeight / 2, 0]}
        scale={[width, totalHeight, depth]}
        geometry={assets.boxGeo}
        material={assets.concreteMat}
      />

      {/* Rooftop parapet and utility box */}
      <mesh
        position={[0, totalHeight + 0.25, 0]}
        scale={[width + 0.2, 0.5, depth + 0.2]}
        geometry={assets.boxGeo}
        material={assets.roofMat}
      />
      <mesh
        position={[-0.9, totalHeight + 0.85, -0.5]}
        scale={[1.4, 0.9, 1.3]}
        geometry={assets.boxGeo}
        material={assets.roofMat}
      />

      {/* Vertical Japanese street sign fascia */}
      <mesh
        position={[width / 2 + 0.22, totalHeight * 0.55, depth / 2 - 0.5]}
        scale={[0.35, Math.min(3.4, totalHeight * 0.55), 0.75]}
        geometry={assets.boxGeo}
        material={assets.signMat}
      />

      {Array.from({ length: floors }, (_, floorIdx) => {
        const y = floorIdx * floorHeight + 1.15;
        const isLit = floorIdx % 2 === 0;
        return (
          <group key={floorIdx} position={[0, y, depth / 2 + 0.03]}>
            {[-1.2, 0, 1.2].map((wx, wi) => {
              const lit = isLit || wi === 1;
              return (
                <mesh
                  key={wi}
                  position={[wx, 0, 0]}
                  scale={[0.85, 0.95, 1]}
                  geometry={assets.planeGeo}
                  material={
                    lit ? assets.windowLitSoftMat : assets.windowDarkMat
                  }
                />
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

const JapaneseBuilding = ({
  pos,
  scale,
  rot,
  variant,
  floors,
  assets,
  machiyaScene,
  pagodaScene,
}: BuildingObject & {
  assets: BuildingAssets;
  machiyaScene: THREE.Object3D;
  pagodaScene: THREE.Object3D;
}) => {
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      {variant === "machiya" && (
        <GlbInstance source={machiyaScene} scale={scale} />
      )}
      {variant === "pagoda" && (
        <GlbInstance source={pagodaScene} scale={scale} />
      )}
      {variant === "urban" && (
        <UrbanBuilding scale={scale} floors={floors} assets={assets} />
      )}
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
    // GLB canopy arches toward +X; rotate PI on the right side so every tree leans over the road.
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
}: {
  roadLength?: number;
  isMobile?: boolean;
  trees: LandscapeObject[];
}) {
  const scenery: Pick<SceneryData, "buildings"> = useMemo(() => {
    const length = roadLength + 20;
    const densityRatio = Math.max(1, roadLength / SCENE_CONFIG.ROAD_LENGTH);
    const buildingCount = Math.round(LANDSCAPE.BUILDING_COUNT * densityRatio);

    return {
      buildings: generateJapaneseBuildings(length, buildingCount),
    };
  }, [roadLength]);

  const buildingAssets = useMemo(() => createBuildingAssets(), []);
  const { scene: machiyaScene } = useGLTF(MACHIYA_MODEL_PATH);
  const { scene: pagodaScene } = useGLTF(PAGODA_MODEL_PATH);

  useEffect(() => {
    return () => {
      disposeBuildingAssets(buildingAssets);
    };
  }, [buildingAssets]);

  return (
    <group>
      <GroundPlane roadLength={roadLength} />

      <SakuraForest trees={trees} isMobile={isMobile} />

      {scenery.buildings.map((data, i) => (
        <JapaneseBuilding
          key={`building-${i}`}
          {...data}
          assets={buildingAssets}
          machiyaScene={machiyaScene}
          pagodaScene={pagodaScene}
        />
      ))}
    </group>
  );
}

useGLTF.preload(SAKURA_TREE_MODEL_PATH);
useGLTF.preload(MACHIYA_MODEL_PATH);
useGLTF.preload(PAGODA_MODEL_PATH);
