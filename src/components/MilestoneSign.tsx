"use client";

import { Text } from "@react-three/drei";
import { SIGN, COLORS, MATERIALS, FONTS } from "@/lib/constants";
import type { ResumeItem, SignDimensions } from "@/types";

interface MilestoneSignProps {
  item: ResumeItem;
  index: number;
  isMobile: boolean;
  distance: number;
}

function getSignDimensions(isMobile: boolean): SignDimensions {
  return {
    width: isMobile ? SIGN.MOBILE.WIDTH : SIGN.DESKTOP.WIDTH,
    height: isMobile ? SIGN.MOBILE.HEIGHT : SIGN.DESKTOP.HEIGHT,
    postHeight: isMobile ? SIGN.MOBILE.POST_HEIGHT : SIGN.DESKTOP.POST_HEIGHT,
    xOffset: isMobile ? SIGN.MOBILE.X_OFFSET : SIGN.DESKTOP.X_OFFSET,
    postRadius: isMobile ? SIGN.POST_RADIUS.MOBILE : SIGN.POST_RADIUS.DESKTOP,
    scale: 1,
  };
}

export function MilestoneSign({
  item,
  index,
  isMobile,
  distance,
}: MilestoneSignProps) {
  const dimensions = getSignDimensions(isMobile);
  const xPos = index % 2 === 0 ? -dimensions.xOffset : dimensions.xOffset;
  const yPos = dimensions.postHeight / 2 + dimensions.height / 2;
  // Twin gantry posts on wide desktop signs; single sturdy post on mobile stays clear of road curb.
  const postOffsets = isMobile ? [0] : [-dimensions.width * 0.32, dimensions.width * 0.32];

  return (
    <group position={[xPos, 0, -distance]}>
      <SignBoard dimensions={dimensions} item={item} isMobile={isMobile} yPos={yPos} />
      <RearFrame dimensions={dimensions} yPos={yPos} postOffsets={postOffsets} />
      <SignLampHoods dimensions={dimensions} yPos={yPos} isMobile={isMobile} />
      {postOffsets.map((px) => (
        <group key={px} position={[px, 0, 0]}>
          <SignPost dimensions={dimensions} yTop={yPos + dimensions.height * 0.34} />
          <PostBase isMobile={isMobile} postRadius={dimensions.postRadius} />
        </group>
      ))}
    </group>
  );
}

function SignBoard({
  dimensions,
  item,
  isMobile,
  yPos,
}: {
  dimensions: SignDimensions;
  item: ResumeItem;
  isMobile: boolean;
  yPos: number;
}) {
  const inset = isMobile ? 0.1 : 0.16;
  const borderT = isMobile ? 0.045 : 0.065;
  const innerW = dimensions.width - inset * 2;
  const innerH = dimensions.height - inset * 2;

  return (
    <group>
      {/* Matte Japanese highway blue sign face */}
      <mesh position={[0, yPos, 0.04]} receiveShadow>
        <planeGeometry args={[dimensions.width, dimensions.height]} />
        <meshStandardMaterial
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
          color={COLORS.SIGN_BACKGROUND}
          roughness={MATERIALS.SIGN.roughness}
          metalness={MATERIALS.SIGN.metalness}
          envMapIntensity={MATERIALS.SIGN.envMapIntensity}
        />
      </mesh>

      {/* Crisp white retroreflective inset border */}
      <group position={[0, yPos, 0.068]}>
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
      </group>

      {/* Dark anodized aluminum backing casing */}
      <mesh position={[0, yPos, -0.04]} castShadow>
        <boxGeometry
          args={[dimensions.width + 0.14, dimensions.height + 0.14, 0.14]}
        />
        <meshStandardMaterial
          color={COLORS.SIGN_FRAME}
          roughness={MATERIALS.FRAME.roughness}
          metalness={MATERIALS.FRAME.metalness}
        />
      </mesh>

      <SignText
        dimensions={dimensions}
        item={item}
        isMobile={isMobile}
        yPos={yPos}
      />
    </group>
  );
}

function RearFrame({
  dimensions,
  yPos,
  postOffsets,
}: {
  dimensions: SignDimensions;
  yPos: number;
  postOffsets: number[];
}) {
  const railYs = [yPos + dimensions.height * 0.28, yPos - dimensions.height * 0.28];

  return (
    <group>
      {/* Horizontal steel mounting rails behind the casing */}
      {railYs.map((ry) => (
        <group key={ry}>
          <mesh position={[0, ry, -0.17]}>
            <boxGeometry args={[dimensions.width * 0.88, 0.14, 0.14]} />
            <meshStandardMaterial
              color={COLORS.POST}
              roughness={0.5}
              metalness={0.75}
            />
          </mesh>
          {/* Steel clamp collars tying cross-rails to posts */}
          {postOffsets.map((px) => (
            <mesh key={px} position={[px, ry, -0.32]}>
              <boxGeometry
                args={[
                  dimensions.postRadius * 2.5,
                  0.24,
                  dimensions.postRadius * 2.6,
                ]}
              />
              <meshStandardMaterial
                color={COLORS.POST_PLATE}
                roughness={0.55}
                metalness={0.8}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function SignLampHoods({
  dimensions,
  yPos,
  isMobile,
}: {
  dimensions: SignDimensions;
  yPos: number;
  isMobile: boolean;
}) {
  const topY = yPos + dimensions.height / 2 + 0.08;
  const lampXs = isMobile
    ? [0]
    : [-dimensions.width * 0.24, dimensions.width * 0.24];
  const hoodW = isMobile ? 0.65 : 1.05;

  return (
    <group>
      {lampXs.map((lx) => (
        <group key={lx} position={[lx, topY, 0]}>
          {/* Supporting bracket arm extending slightly over sign face */}
          <mesh position={[0, 0.12, 0.26]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[0.08, 0.08, 0.62]} />
            <meshStandardMaterial
              color={COLORS.SIGN_FRAME}
              roughness={0.55}
              metalness={0.75}
            />
          </mesh>
          {/* Angled lamp hood */}
          <mesh position={[0, 0.16, 0.56]} rotation={[0.38, 0, 0]}>
            <boxGeometry args={[hoodW, 0.12, 0.28]} />
            <meshStandardMaterial
              color={COLORS.SIGN_FRAME}
              roughness={0.5}
              metalness={0.78}
            />
          </mesh>
          {/* Warm-white LED diffuser strip */}
          <mesh position={[0, 0.1, 0.54]} rotation={[Math.PI / 2 + 0.38, 0, 0]}>
            <planeGeometry args={[hoodW - 0.14, 0.12]} />
            <meshStandardMaterial
              color={COLORS.SIGN_LAMP_LENS}
              emissive={COLORS.SIGN_LAMP_LENS}
              emissiveIntensity={1.6}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SignText({
  dimensions,
  item,
  isMobile,
  yPos,
}: {
  dimensions: SignDimensions;
  item: ResumeItem;
  isMobile: boolean;
  yPos: number;
}) {
  const titleLength = item.title.length;
  const descLength = item.description.length;

  const titleFontSize = isMobile
    ? titleLength > 45
      ? 0.2
      : titleLength > 24
        ? 0.27
        : 0.36
    : titleLength > 50
      ? 0.37
      : titleLength > 28
        ? 0.4
        : 0.5;

  const descriptionFontSize =
    descLength > 105 ? 0.21 : descLength > 70 ? 0.23 : 0.25;

  const fontSize = {
    title: titleFontSize,
    company: isMobile ? (titleLength > 45 ? 0.2 : 0.22) : 0.32,
    description: descriptionFontSize,
    date: isMobile ? 0.19 : 0.23,
  };

  const isTwoLineTitle = !isMobile && titleLength > 50;
  const isLongMobileTitle = isMobile && titleLength > 45;
  const titleY = isMobile
    ? isLongMobileTitle
      ? dimensions.height * 0.16
      : dimensions.height * 0.21
    : isTwoLineTitle
      ? dimensions.height * 0.28
      : dimensions.height * 0.3;
  const companyY = isMobile
    ? -dimensions.height * 0.16
    : isTwoLineTitle
      ? dimensions.height * 0.04
      : dimensions.height * 0.09;
  const descriptionY = isTwoLineTitle
    ? -dimensions.height * 0.06
    : -dimensions.height * 0.03;
  const dateY = isMobile
    ? -dimensions.height * 0.37
    : -dimensions.height * 0.39;
  const textMaxWidth = dimensions.width - (isMobile ? 0.48 : 0.9);

  return (
    <group scale={dimensions.scale} position={[0, yPos, 0.095]}>
      <Text
        position={[0, titleY, 0]}
        fontSize={fontSize.title}
        color={COLORS.SIGN_TITLE}
        anchorX="center"
        anchorY="middle"
        textAlign="center"
        maxWidth={textMaxWidth}
        lineHeight={1.08}
        font={FONTS.INTER_BOLD}
      >
        {item.title}
      </Text>

      <Text
        position={[0, companyY, 0]}
        fontSize={fontSize.company}
        color={COLORS.SIGN_COMPANY}
        anchorX="center"
        anchorY="middle"
        textAlign="center"
        maxWidth={textMaxWidth}
        font={FONTS.INTER_BOLD}
      >
        {item.company}
      </Text>

      {!isMobile && (
        <Text
          position={[0, descriptionY, 0]}
          fontSize={fontSize.description}
          color={COLORS.SIGN_DESCRIPTION}
          anchorX="center"
          anchorY="top"
          maxWidth={dimensions.width - 1.2}
          textAlign="center"
          lineHeight={1.24}
          font={FONTS.INTER_BOLD}
        >
          {item.description}
        </Text>
      )}

      <Text
        position={[0, dateY, 0]}
        fontSize={fontSize.date}
        color={COLORS.SIGN_DATE}
        anchorX="center"
        anchorY="bottom"
        font={FONTS.INTER_BOLD}
      >
        {item.date}
      </Text>
    </group>
  );
}

function SignPost({
  dimensions,
  yTop,
}: {
  dimensions: SignDimensions;
  yTop: number;
}) {
  return (
    <mesh position={[0, yTop / 2, -0.34]} castShadow>
      <cylinderGeometry
        args={[
          dimensions.postRadius * 0.85,
          dimensions.postRadius * 0.9,
          yTop,
          10,
        ]}
      />
      <meshStandardMaterial
        color={COLORS.POST}
        roughness={0.46}
        metalness={0.78}
      />
    </mesh>
  );
}

function PostBase({
  isMobile,
  postRadius,
}: {
  isMobile: boolean;
  postRadius: number;
}) {
  const footingW = isMobile ? 0.62 : 0.95;
  const footingH = isMobile ? 0.3 : 0.42;
  const plateW = footingW * 0.68;
  const boltOff = plateW * 0.36;
  const boltR = postRadius * 0.22;

  return (
    <group position={[0, 0, -0.34]}>
      {/* Concrete foundation pedestal */}
      <mesh position={[0, footingH / 2, 0]} receiveShadow>
        <boxGeometry args={[footingW, footingH, footingW]} />
        <meshStandardMaterial color={COLORS.POST_BASE} roughness={0.94} />
      </mesh>
      {/* Steel base flange plate */}
      <mesh position={[0, footingH + 0.03, 0]}>
        <boxGeometry args={[plateW, 0.06, plateW]} />
        <meshStandardMaterial
          color={COLORS.POST_PLATE}
          roughness={0.5}
          metalness={0.82}
        />
      </mesh>
      {/* 4 corner anchor bolts */}
      {[-boltOff, boltOff].map((bx) =>
        [-boltOff, boltOff].map((bz) => (
          <mesh key={`${bx}-${bz}`} position={[bx, footingH + 0.08, bz]}>
            <cylinderGeometry args={[boltR, boltR, 0.06, 6]} />
            <meshStandardMaterial
              color={COLORS.POST}
              roughness={0.4}
              metalness={0.85}
            />
          </mesh>
        ))
      )}
    </group>
  );
}
