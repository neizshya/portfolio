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

  return (
    <group position={[xPos, 0, -distance]}>
      <SignBoard dimensions={dimensions} item={item} isMobile={isMobile} />
      <SignPost dimensions={dimensions} />
      <PostBase isMobile={isMobile} />
    </group>
  );
}

function SignBoard({
  dimensions,
  item,
  isMobile,
}: {
  dimensions: SignDimensions;
  item: ResumeItem;
  isMobile: boolean;
}) {
  const yPos = dimensions.postHeight / 2 + dimensions.height / 2;

  return (
    <group>
      <mesh position={[0, yPos, 0.06]} castShadow receiveShadow>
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

      <mesh position={[0, yPos, -0.08]}>
        <boxGeometry
          args={[dimensions.width + 0.2, dimensions.height + 0.2, 0.1]}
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
      ? 0.26
      : titleLength > 24
        ? 0.3
        : 0.39
    : titleLength > 50
      ? 0.38
      : titleLength > 28
        ? 0.41
        : 0.52;

  const descriptionFontSize =
    descLength > 105 ? 0.22 : descLength > 70 ? 0.24 : 0.26;

  const fontSize = {
    title: titleFontSize,
    company: isMobile ? 0.24 : 0.33,
    description: descriptionFontSize,
    date: isMobile ? 0.22 : 0.24,
  };

  const isTwoLineTitle = !isMobile && titleLength > 50;
  const titleY = isMobile
    ? dimensions.height * 0.26
    : isTwoLineTitle
      ? dimensions.height * 0.29
      : dimensions.height * 0.31;
  const companyY = isMobile
    ? -dimensions.height * 0.13
    : isTwoLineTitle
      ? dimensions.height * 0.05
      : dimensions.height * 0.1;
  const descriptionY = isTwoLineTitle
    ? -dimensions.height * 0.05
    : -dimensions.height * 0.02;
  const dateY = isMobile
    ? -dimensions.height * 0.4
    : -dimensions.height * 0.41;
  const textMaxWidth = dimensions.width - (isMobile ? 0.3 : 0.6);

  return (
    <group scale={dimensions.scale} position={[0, yPos, 0.08]}>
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
          maxWidth={dimensions.width - 1.0}
          textAlign="center"
          lineHeight={1.24}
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
      >
        {item.date}
      </Text>
    </group>
  );
}

function SignPost({ dimensions }: { dimensions: SignDimensions }) {
  return (
    <mesh position={[0, dimensions.postHeight / 2, -0.2]} castShadow>
      <cylinderGeometry
        args={[
          dimensions.postRadius,
          dimensions.postRadius,
          dimensions.postHeight,
        ]}
      />
      <meshStandardMaterial
        color={COLORS.POST}
        roughness={MATERIALS.POST.roughness}
        metalness={MATERIALS.POST.metalness}
      />
    </mesh>
  );
}

function PostBase({ isMobile }: { isMobile: boolean }) {
  const size = isMobile ? 0.5 : 0.8;
  const height = isMobile ? 0.3 : 0.4;

  return (
    <mesh position={[0, height / 2, -0.2]} receiveShadow>
      <boxGeometry args={[size, height, size]} />
      <meshStandardMaterial color={COLORS.POST_BASE} />
    </mesh>
  );
}
