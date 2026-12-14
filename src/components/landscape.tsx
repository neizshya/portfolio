"use client";
import React, { useMemo } from "react";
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

const SakuraTree = ({ pos, scale, rot = 0 }: LandscapeObject) => {
  return (
    <group position={pos} rotation={[0, rot, 0]} scale={[scale, scale, scale]}>
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.3, 2.3, 6]} />
        <meshStandardMaterial color={COLORS.SAKURA_TRUNK} roughness={0.9} />
      </mesh>
      <mesh position={[-0.45, 2.1, 0.1]} rotation={[0, 0, 0.55]} castShadow>
        <cylinderGeometry args={[0.07, 0.13, 1.2, 5]} />
        <meshStandardMaterial color={COLORS.SAKURA_TRUNK} roughness={0.9} />
      </mesh>
      <mesh position={[0.45, 2.15, -0.15]} rotation={[0.15, 0, -0.5]} castShadow>
        <cylinderGeometry args={[0.07, 0.12, 1.15, 5]} />
        <meshStandardMaterial color={COLORS.SAKURA_TRUNK} roughness={0.9} />
      </mesh>

      <mesh position={[0, 2.85, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.35, 1]} />
        <meshStandardMaterial color={COLORS.SAKURA_MID} roughness={0.85} />
      </mesh>
      <mesh position={[-0.95, 2.55, 0.25]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.95, 1]} />
        <meshStandardMaterial color={COLORS.SAKURA_DARK} roughness={0.85} />
      </mesh>
      <mesh position={[0.95, 2.6, -0.2]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.0, 1]} />
        <meshStandardMaterial color={COLORS.SAKURA_DARK} roughness={0.85} />
      </mesh>
      <mesh position={[0.15, 3.55, 0.2]} castShadow>
        <dodecahedronGeometry args={[0.95, 1]} />
        <meshStandardMaterial color={COLORS.SAKURA_LIGHT} roughness={0.8} />
      </mesh>
      <mesh position={[-0.25, 2.7, -0.8]} castShadow>
        <dodecahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial color={COLORS.SAKURA_MID} roughness={0.85} />
      </mesh>
    </group>
  );
};

function MachiyaBuilding({ scale }: { scale: number }) {
  return (
    <group scale={[scale, scale, scale]}>
      <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 3.2, 4.4]} />
        <meshStandardMaterial color={COLORS.BUILDING_WOOD} roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 1.9, 4.2]} />
        <meshStandardMaterial
          color={COLORS.BUILDING_PLASTER}
          roughness={0.85}
        />
      </mesh>

      {/* Sloped tiled roof overhang */}
      <mesh
        position={[0, 5.55, 1.25]}
        rotation={[0.42, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[6.4, 0.28, 3.2]} />
        <meshStandardMaterial color={COLORS.BUILDING_ROOF} roughness={0.75} />
      </mesh>
      <mesh
        position={[0, 5.55, -1.25]}
        rotation={[-0.42, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[6.4, 0.28, 3.2]} />
        <meshStandardMaterial color={COLORS.BUILDING_ROOF} roughness={0.75} />
      </mesh>
      <mesh position={[0, 6.22, 0]} castShadow>
        <boxGeometry args={[6.6, 0.35, 0.45]} />
        <meshStandardMaterial color={COLORS.BUILDING_ROOF} roughness={0.7} />
      </mesh>

      {/* Lower wooden eave above shopfront */}
      <mesh position={[0, 3.15, 2.45]} rotation={[0.22, 0, 0]} castShadow>
        <boxGeometry args={[5.8, 0.16, 1.1]} />
        <meshStandardMaterial color={COLORS.BUILDING_ROOF} roughness={0.8} />
      </mesh>

      {/* Warm dusk-lit shoji windows facing the road */}
      <mesh position={[-1.3, 1.45, 2.22]}>
        <planeGeometry args={[1.6, 1.4]} />
        <meshStandardMaterial
          color={COLORS.BUILDING_WINDOW_LIT}
          emissive={COLORS.BUILDING_WINDOW_LIT}
          emissiveIntensity={0.45}
        />
      </mesh>
      <mesh position={[1.3, 1.45, 2.22]}>
        <planeGeometry args={[1.6, 1.4]} />
        <meshStandardMaterial
          color={COLORS.BUILDING_WINDOW_LIT}
          emissive={COLORS.BUILDING_WINDOW_LIT}
          emissiveIntensity={0.45}
        />
      </mesh>
      <mesh position={[0, 4.1, 2.12]}>
        <planeGeometry args={[2.4, 0.95]} />
        <meshStandardMaterial
          color={COLORS.BUILDING_WINDOW_LIT}
          emissive={COLORS.BUILDING_WINDOW_LIT}
          emissiveIntensity={0.35}
        />
      </mesh>
    </group>
  );
}

function PagodaBuilding({ scale }: { scale: number }) {
  const tiers = [
    { y: 1.5, width: 4.8, height: 3.0, roofWidth: 6.4 },
    { y: 4.5, width: 3.8, height: 2.5, roofWidth: 5.3 },
    { y: 7.0, width: 2.9, height: 2.1, roofWidth: 4.3 },
  ];

  return (
    <group scale={[scale, scale, scale]}>
      {tiers.map((tier, idx) => (
        <group key={idx} position={[0, tier.y, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[tier.width, tier.height, tier.width]} />
            <meshStandardMaterial
              color={COLORS.BUILDING_PLASTER}
              roughness={0.85}
            />
          </mesh>
          <mesh position={[0, 0, tier.width / 2 + 0.04]}>
            <boxGeometry args={[tier.width * 0.85, 0.25, 0.08]} />
            <meshStandardMaterial
              color={COLORS.BUILDING_VERMILION}
              roughness={0.7}
            />
          </mesh>
          <mesh
            position={[0, tier.height / 2 + 0.35, 0]}
            rotation={[0, Math.PI / 4, 0]}
            castShadow
            receiveShadow
          >
            <coneGeometry args={[tier.roofWidth * 0.72, 1.25, 4]} />
            <meshStandardMaterial
              color={COLORS.BUILDING_ROOF}
              roughness={0.75}
            />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 9.6, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.16, 2.2, 6]} />
        <meshStandardMaterial
          color={COLORS.BUILDING_VERMILION}
          roughness={0.6}
        />
      </mesh>
    </group>
  );
}

function UrbanBuilding({ scale, floors }: { scale: number; floors: number }) {
  const floorHeight = 2.1;
  const totalHeight = floors * floorHeight;
  const width = 4.6;
  const depth = 4.2;

  return (
    <group scale={[scale, scale, scale]}>
      <mesh position={[0, totalHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, totalHeight, depth]} />
        <meshStandardMaterial
          color={COLORS.BUILDING_CONCRETE}
          roughness={0.88}
        />
      </mesh>

      {/* Rooftop parapet and utility box */}
      <mesh position={[0, totalHeight + 0.25, 0]} castShadow>
        <boxGeometry args={[width + 0.2, 0.5, depth + 0.2]} />
        <meshStandardMaterial color={COLORS.BUILDING_ROOF} roughness={0.8} />
      </mesh>
      <mesh position={[-0.9, totalHeight + 0.85, -0.5]} castShadow>
        <boxGeometry args={[1.4, 0.9, 1.3]} />
        <meshStandardMaterial color={COLORS.BUILDING_ROOF} roughness={0.85} />
      </mesh>

      {/* Vertical Japanese street sign fascia */}
      <mesh position={[width / 2 + 0.22, totalHeight * 0.55, depth / 2 - 0.5]}>
        <boxGeometry args={[0.35, Math.min(3.4, totalHeight * 0.55), 0.75]} />
        <meshStandardMaterial
          color={COLORS.BUILDING_VERMILION}
          emissive={COLORS.BUILDING_VERMILION}
          emissiveIntensity={0.25}
          roughness={0.5}
        />
      </mesh>

      {Array.from({ length: floors }, (_, floorIdx) => {
        const y = floorIdx * floorHeight + 1.15;
        const isLit = floorIdx % 2 === 0;
        return (
          <group key={floorIdx} position={[0, y, depth / 2 + 0.03]}>
            {[-1.2, 0, 1.2].map((wx, wi) => {
              const lit = isLit || wi === 1;
              return (
                <mesh key={wi} position={[wx, 0, 0]}>
                  <planeGeometry args={[0.85, 0.95]} />
                  <meshStandardMaterial
                    color={
                      lit
                        ? COLORS.BUILDING_WINDOW_LIT
                        : COLORS.BUILDING_WINDOW_DARK
                    }
                    emissive={lit ? COLORS.BUILDING_WINDOW_LIT : "#000000"}
                    emissiveIntensity={lit ? 0.35 : 0}
                  />
                </mesh>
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
}: BuildingObject) => {
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      {variant === "machiya" && <MachiyaBuilding scale={scale} />}
      {variant === "pagoda" && <PagodaBuilding scale={scale} />}
      {variant === "urban" && <UrbanBuilding scale={scale} floors={floors} />}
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

function isNearMilestoneSign(x: number, z: number): boolean {
  const absX = Math.abs(x);
  if (absX > 13) return false;
  const distAlongRoad = -z;
  if (distAlongRoad < MILESTONE_LAYOUT.START_DISTANCE - 6) return false;
  const offset =
    (distAlongRoad - MILESTONE_LAYOUT.START_DISTANCE) %
    MILESTONE_LAYOUT.SPACING;
  return offset < 6 || offset > MILESTONE_LAYOUT.SPACING - 6;
}

function generateSakuraTrees(length: number, count: number): LandscapeObject[] {
  const trees: LandscapeObject[] = [];

  for (let i = 0; i < count; i++) {
    const r1 = pseudoRandom(i * 13.5 + 1.1);
    const r2 = pseudoRandom(i * 42.1 + 2.3);
    const r3 = pseudoRandom(i * 7.8 + 3.7);
    const r4 = pseudoRandom(i * 19.3 + 4.1);

    const z = 18 - r1 * length;
    const isLeft = i % 2 === 0;
    const xBase = isLeft ? -1 : 1;
    let xDist =
      LANDSCAPE.TREE.MIN_DISTANCE +
      r3 * (LANDSCAPE.TREE.MAX_DISTANCE - LANDSCAPE.TREE.MIN_DISTANCE);

    if (isNearMilestoneSign(xBase * xDist, z)) {
      xDist = 13.5 + r3 * 2.5;
    }

    const scale =
      LANDSCAPE.TREE.MIN_SCALE +
      r2 * (LANDSCAPE.TREE.MAX_SCALE - LANDSCAPE.TREE.MIN_SCALE);
    const rot = r4 * Math.PI * 2;

    trees.push({
      pos: [xBase * xDist, 0, z],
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
}: {
  roadLength?: number;
}) {
  const scenery: SceneryData = useMemo(() => {
    const length = roadLength + 50;
    const densityRatio = Math.max(1, roadLength / SCENE_CONFIG.ROAD_LENGTH);
    const treeCount = Math.round(LANDSCAPE.TREE_COUNT * densityRatio);
    const buildingCount = Math.round(LANDSCAPE.BUILDING_COUNT * densityRatio);

    return {
      trees: generateSakuraTrees(length, treeCount),
      buildings: generateJapaneseBuildings(length, buildingCount),
    };
  }, [roadLength]);

  return (
    <group>
      <GroundPlane roadLength={roadLength} />

      {scenery.trees.map((data, i) => (
        <SakuraTree
          key={`sakura-${i}`}
          pos={data.pos}
          scale={data.scale}
          rot={data.rot}
        />
      ))}

      {scenery.buildings.map((data, i) => (
        <JapaneseBuilding key={`building-${i}`} {...data} />
      ))}
    </group>
  );
}
