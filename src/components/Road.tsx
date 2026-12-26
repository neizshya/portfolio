"use client";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ThreeElements } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useViewport } from "@/hooks";
import {
  SCENE_CONFIG,
  ROAD,
  BILLBOARD,
  COLORS,
  MATERIALS,
  FONTS,
} from "@/lib/constants";

function generateDashPositions(billboardDistance: number): { z: number }[] {
  const dashes: { z: number }[] = [];
  const stopZ = -billboardDistance + ROAD.DASH_LENGTH;

  for (
    let z = SCENE_CONFIG.BUFFER_LENGTH - 3;
    z >= stopZ;
    z -= ROAD.DASH_SPACING
  ) {
    dashes.push({ z });
  }

  return dashes;
}

function RoadSurface({
  width,
  zPos,
  totalLength,
}: {
  width: number;
  zPos: number;
  totalLength: number;
}) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, zPos]} receiveShadow>
      <planeGeometry args={[width, totalLength]} />
      <meshStandardMaterial
        color={COLORS.ROAD_SURFACE}
        roughness={MATERIALS.ROAD.roughness}
        metalness={MATERIALS.ROAD.metalness}
      />
    </mesh>
  );
}

function RoadDashes({ dashes }: { dashes: { z: number }[] }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(
    () => new THREE.BoxGeometry(ROAD.LANE_WIDTH, 0.02, ROAD.DASH_LENGTH),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    dashes.forEach((dash, i) => {
      dummy.position.set(0, 0.02, dash.z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [dashes]);

  return (
    <instancedMesh
      key={dashes.length}
      ref={meshRef}
      args={[geometry, undefined, dashes.length]}
      receiveShadow
      frustumCulled={false}
    >
      <meshStandardMaterial
        color={COLORS.ROAD_DASH}
        roughness={0.25}
        metalness={0}
      />
    </instancedMesh>
  );
}

function RoadCurb({
  position,
  width,
  totalLength,
}: {
  position: [number, number, number];
  width: number;
  totalLength: number;
}) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={[width, ROAD.CURB.HEIGHT, totalLength]} />
      <meshStandardMaterial
        color={COLORS.CURB}
        roughness={MATERIALS.CURB.roughness}
        metalness={MATERIALS.CURB.metalness}
      />
    </mesh>
  );
}

function EndBillboard({ distance }: { distance: number }) {
  return (
    <group position={[0, 0, -distance]}>
      <BillboardPoles />
      <BillboardSign />
      <BillboardLight />
    </group>
  );
}

function BillboardPoles() {
  return (
    <>
      {[-4, 4].map((x) => (
        <mesh key={x} position={[x, BILLBOARD.POLE_HEIGHT / 2, 0]}>
          <cylinderGeometry
            args={[
              BILLBOARD.POLE_RADIUS,
              BILLBOARD.POLE_RADIUS,
              BILLBOARD.POLE_HEIGHT,
            ]}
          />
          <meshStandardMaterial color={COLORS.POST} roughness={0.5} />
        </mesh>
      ))}
    </>
  );
}

function BillboardSign() {
  return (
    <>
      <mesh position={[0, BILLBOARD.SIGN_HEIGHT_POS, 0]}>
        <boxGeometry args={[BILLBOARD.WIDTH, BILLBOARD.HEIGHT, 0.5]} />
        <meshStandardMaterial
          color={COLORS.BILLBOARD_RED}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>

      <Text
        position={[0, BILLBOARD.SIGN_HEIGHT_POS + 1.2, 0.3]}
        fontSize={0.9}
        color={COLORS.SIGN_TITLE}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.04}
        outlineColor={COLORS.SIGN_FRAME}
        font={FONTS.INTER_BOLD}
      >
        ROAD ENDS
      </Text>

      <Text
        position={[0, BILLBOARD.SIGN_HEIGHT_POS - 0.5, 0.3]}
        fontSize={0.28}
        color="#eeeeee"
        anchorX="center"
        anchorY="middle"
        textAlign="center"
        maxWidth={BILLBOARD.WIDTH - 1}
        lineHeight={1.4}
        font={FONTS.INTER_BOLD}
      >
        {`PROJECT UNDER DEVELOPMENT\n\nContact for Full Version:\n+62-895-2535-7275\nNurul.adzan24@gmail.com \n scroll down to look at projects I've become part of in the past`}
      </Text>
    </>
  );
}

function BillboardLight() {
  return (
    <pointLight
      position={[0, BILLBOARD.SIGN_HEIGHT_POS + 2.5, 2]}
      color="red"
      intensity={2}
      distance={10}
    />
  );
}

type RoadProps = ThreeElements["group"] & {
  billboardDistance?: number;
};

export default function Road({
  billboardDistance = SCENE_CONFIG.TRAVEL,
  ...props
}: RoadProps) {
  const { isMobile } = useViewport();
  const width = isMobile ? ROAD.MOBILE_WIDTH : ROAD.DESKTOP_WIDTH;
  const curbWidth = isMobile ? ROAD.CURB.MOBILE_WIDTH : ROAD.CURB.DESKTOP_WIDTH;

  // Terminate road geometry directly under the EndBillboard at -billboardDistance.
  const totalLength = billboardDistance + SCENE_CONFIG.BUFFER_LENGTH;
  const zPos = (SCENE_CONFIG.BUFFER_LENGTH - billboardDistance) / 2;

  const dashes = useMemo(
    () => generateDashPositions(billboardDistance),
    [billboardDistance]
  );

  return (
    <group {...props}>
      <RoadSurface width={width} zPos={zPos} totalLength={totalLength} />

      <RoadDashes dashes={dashes} />

      <RoadCurb
        position={[-width / 2 - 0.5, 0.1, zPos]}
        width={curbWidth}
        totalLength={totalLength}
      />

      <RoadCurb
        position={[width / 2 + 0.5, 0.1, zPos]}
        width={curbWidth}
        totalLength={totalLength}
      />

      <RoadCurb
        position={[0, 0.1, -billboardDistance]}
        width={width + curbWidth + 1}
        totalLength={curbWidth}
      />

      <EndBillboard distance={billboardDistance} />
    </group>
  );
}
