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

function EndBillboard({
  distance,
  isMobile,
}: {
  distance: number;
  isMobile: boolean;
}) {
  const width = isMobile ? 5.6 : BILLBOARD.WIDTH;
  const height = isMobile ? 3.2 : BILLBOARD.HEIGHT;
  const yPos = isMobile ? 4.4 : BILLBOARD.SIGN_HEIGHT_POS;
  const postX = isMobile ? 2.8 : 4.15;
  const postRadius = isMobile ? 0.16 : BILLBOARD.POLE_RADIUS;
  const poleTop = yPos + height * 0.42;

  return (
    <group position={[0, 0, -distance]}>
      <BillboardPoles
        postX={postX}
        postRadius={postRadius}
        poleTop={poleTop}
        width={width}
        height={height}
        yPos={yPos}
        isMobile={isMobile}
      />
      <BillboardSign
        width={width}
        height={height}
        yPos={yPos}
        isMobile={isMobile}
      />
    </group>
  );
}

function BillboardPoles({
  postX,
  postRadius,
  poleTop,
  width,
  height,
  yPos,
  isMobile,
}: {
  postX: number;
  postRadius: number;
  poleTop: number;
  width: number;
  height: number;
  yPos: number;
  isMobile: boolean;
}) {
  const baseW = isMobile ? 0.62 : 0.9;
  const baseH = isMobile ? 0.34 : 0.44;
  const plateW = isMobile ? 0.46 : 0.68;
  const boltOffset = isMobile ? 0.16 : 0.24;
  const railYs = [yPos + height * 0.28, yPos - height * 0.28];

  return (
    <group>
      {[-postX, postX].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {/* Steel gantry post */}
          <mesh position={[0, poleTop / 2, -0.34]} castShadow>
            <cylinderGeometry args={[postRadius, postRadius * 1.08, poleTop, 12]} />
            <meshStandardMaterial
              color={COLORS.POST}
              roughness={MATERIALS.POST.roughness}
              metalness={MATERIALS.POST.metalness}
            />
          </mesh>

          {/* Subtle amber roadside reflector collars */}
          {[1.1, 1.55].map((ry) => (
            <mesh key={ry} position={[0, ry, -0.34]}>
              <cylinderGeometry
                args={[postRadius * 1.09, postRadius * 1.09, 0.12, 12]}
              />
              <meshStandardMaterial
                color={COLORS.SIGN_COMPANY}
                emissive={COLORS.SIGN_COMPANY}
                emissiveIntensity={0.25}
                roughness={0.4}
                metalness={0.1}
              />
            </mesh>
          ))}

          {/* Concrete footing + flange plate + 4 anchor bolts */}
          <mesh position={[0, baseH / 2 - 0.1, -0.34]} receiveShadow castShadow>
            <boxGeometry args={[baseW, baseH, baseW]} />
            <meshStandardMaterial
              color={COLORS.POST_BASE}
              roughness={0.95}
              metalness={0}
            />
          </mesh>
          <mesh position={[0, baseH - 0.08, -0.34]}>
            <boxGeometry args={[plateW, 0.06, plateW]} />
            <meshStandardMaterial
              color={COLORS.POST_PLATE}
              roughness={0.55}
              metalness={0.85}
            />
          </mesh>
          {[
            [-boltOffset, -boltOffset],
            [boltOffset, -boltOffset],
            [-boltOffset, boltOffset],
            [boltOffset, boltOffset],
          ].map(([bx, bz]) => (
            <mesh
              key={`${bx}-${bz}`}
              position={[bx, baseH - 0.03, -0.34 + bz]}
            >
              <cylinderGeometry args={[0.025, 0.025, 0.06, 6]} />
              <meshStandardMaterial
                color={COLORS.POST}
                roughness={0.4}
                metalness={0.9}
              />
            </mesh>
          ))}

          {/* Top end cap */}
          <mesh position={[0, poleTop + 0.03, -0.34]}>
            <cylinderGeometry
              args={[postRadius * 1.05, postRadius * 1.05, 0.06, 12]}
            />
            <meshStandardMaterial
              color={COLORS.POST_PLATE}
              roughness={0.5}
              metalness={0.85}
            />
          </mesh>
        </group>
      ))}

      {/* Horizontal rear mounting rails + clamp collars */}
      {railYs.map((ry) => (
        <group key={ry}>
          <mesh position={[0, ry, -0.17]}>
            <boxGeometry args={[width * 0.9, 0.16, 0.14]} />
            <meshStandardMaterial
              color={COLORS.POST}
              roughness={0.5}
              metalness={0.75}
            />
          </mesh>
          {[-postX, postX].map((px) => (
            <mesh key={px} position={[px, ry, -0.32]}>
              <boxGeometry
                args={[postRadius * 2.5, 0.26, postRadius * 2.6]}
              />
              <meshStandardMaterial
                color={COLORS.POST_PLATE}
                roughness={0.55}
                metalness={0.85}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function BillboardSign({
  width,
  height,
  yPos,
  isMobile,
}: {
  width: number;
  height: number;
  yPos: number;
  isMobile: boolean;
}) {
  const inset = isMobile ? 0.12 : 0.18;
  const borderT = isMobile ? 0.05 : 0.075;
  const innerW = width - inset * 2;
  const innerH = height - inset * 2;
  const lampCount = isMobile ? 2 : 3;
  const lampXs =
    lampCount === 2 ? [-width * 0.24, width * 0.24] : [-width * 0.3, 0, width * 0.3];

  return (
    <group>
      {/* Dark anodized aluminum backing casing */}
      <mesh position={[0, yPos, -0.04]} castShadow>
        <boxGeometry args={[width + 0.2, height + 0.2, 0.16]} />
        <meshStandardMaterial
          color={COLORS.SIGN_FRAME}
          roughness={MATERIALS.FRAME.roughness}
          metalness={MATERIALS.FRAME.metalness}
        />
      </mesh>

      {/* Matte crimson overhead gantry face */}
      <mesh position={[0, yPos, 0.045]} receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
          color="#8f1f24"
          roughness={0.9}
          metalness={0}
          envMapIntensity={0.15}
        />
      </mesh>

      {/* Crisp white retroreflective inset border */}
      <group position={[0, yPos, 0.072]}>
        <mesh position={[0, innerH / 2, 0]}>
          <planeGeometry args={[innerW + borderT, borderT]} />
          <meshStandardMaterial color={COLORS.SIGN_BORDER} roughness={0.75} metalness={0} />
        </mesh>
        <mesh position={[0, -innerH / 2, 0]}>
          <planeGeometry args={[innerW + borderT, borderT]} />
          <meshStandardMaterial color={COLORS.SIGN_BORDER} roughness={0.75} metalness={0} />
        </mesh>
        <mesh position={[-innerW / 2, 0, 0]}>
          <planeGeometry args={[borderT, innerH]} />
          <meshStandardMaterial color={COLORS.SIGN_BORDER} roughness={0.75} metalness={0} />
        </mesh>
        <mesh position={[innerW / 2, 0, 0]}>
          <planeGeometry args={[borderT, innerH]} />
          <meshStandardMaterial color={COLORS.SIGN_BORDER} roughness={0.75} metalness={0} />
        </mesh>
        {/* Subtle horizontal divider between headline and message */}
        <mesh position={[0, innerH * 0.08, 0]}>
          <planeGeometry args={[innerW * 0.72, isMobile ? 0.028 : 0.036]} />
          <meshStandardMaterial color={COLORS.SIGN_BORDER} roughness={0.75} metalness={0} />
        </mesh>
      </group>

      {/* Overhead sign lamp hoods */}
      {lampXs.map((lx) => (
        <group
          key={lx}
          position={[lx, yPos + height / 2 + 0.14, 0.22]}
        >
          <mesh position={[0, -0.04, -0.18]}>
            <boxGeometry args={[0.06, 0.06, 0.36]} />
            <meshStandardMaterial
              color={COLORS.SIGN_FRAME}
              roughness={0.55}
              metalness={0.8}
            />
          </mesh>
          <mesh position={[0, 0, 0.02]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[isMobile ? 0.42 : 0.62, 0.08, 0.2]} />
            <meshStandardMaterial
              color={COLORS.SIGN_FRAME}
              roughness={0.5}
              metalness={0.8}
            />
          </mesh>
          <mesh position={[0, -0.042, 0.02]} rotation={[Math.PI / 2 + 0.25, 0, 0]}>
            <planeGeometry args={[isMobile ? 0.34 : 0.52, 0.11]} />
            <meshStandardMaterial
              color={COLORS.SIGN_LAMP_LENS}
              emissive={COLORS.SIGN_LAMP_LENS}
              emissiveIntensity={1.0}
              roughness={0.3}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Sign typography */}
      <Text
        position={[0, yPos + height * 0.25, 0.1]}
        fontSize={isMobile ? 0.58 : 0.92}
        letterSpacing={0.04}
        color={COLORS.SIGN_TITLE}
        anchorX="center"
        anchorY="middle"
        font={FONTS.INTER_BOLD}
      >
        ROAD ENDS
      </Text>

      <Text
        position={[0, yPos - height * 0.1, 0.1]}
        fontSize={isMobile ? 0.24 : 0.32}
        color={COLORS.SIGN_DESCRIPTION}
        anchorX="center"
        anchorY="middle"
        textAlign="center"
        maxWidth={innerW - (isMobile ? 0.4 : 1.0)}
        lineHeight={1.32}
        font={FONTS.INTER_BOLD}
      >
        {"Scroll down to view selected projects\nand my background below."}
      </Text>

      <Text
        position={[0, yPos - height * 0.32, 0.1]}
        fontSize={isMobile ? 0.22 : 0.3}
        color={COLORS.SIGN_COMPANY}
        anchorX="center"
        anchorY="middle"
        textAlign="center"
        font={FONTS.INTER_BOLD}
      >
        nurul.adzan24@gmail.com
      </Text>
    </group>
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

      <EndBillboard distance={billboardDistance} isMobile={isMobile} />
    </group>
  );
}
