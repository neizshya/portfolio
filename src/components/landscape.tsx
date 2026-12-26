"use client";
import React, { useEffect, useMemo, useRef } from "react";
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

interface BlossomCard {
  pos: THREE.Vector3;
  scale: THREE.Vector3;
  rot: THREE.Euler;
  color: string;
}

interface TubeSpec {
  points: THREE.Vector3[];
  rStart: number;
  rEnd: number;
  tubularSegments: number;
  radialSegments: number;
}

function createBarkTextures(size: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#4b332b";
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    // Subtle vertical bark fibers.
    for (let i = 0; i < 90; i++) {
      const r1 = pseudoRandom(i * 11.3 + 0.7);
      const r2 = pseudoRandom(i * 23.1 + 1.9);
      const x = r1 * size;
      const w = 1 + r2 * 3;
      const shade = r2 > 0.5 ? "rgba(96,68,56,0.32)" : "rgba(38,24,20,0.36)";
      ctx.fillStyle = shade;
      ctx.fillRect(x, 0, w, size);

      bCtx.fillStyle = r2 > 0.5 ? "rgba(170,170,170,0.35)" : "rgba(85,85,85,0.35)";
      bCtx.fillRect(x, 0, w, size);
    }

    // Horizontal lenticels characteristic of cherry/sakura bark.
    for (let i = 0; i < 140; i++) {
      const r1 = pseudoRandom(i * 31.7 + 4.2);
      const r2 = pseudoRandom(i * 47.9 + 8.3);
      const r3 = pseudoRandom(i * 59.3 + 2.1);
      const x = r1 * size;
      const y = r2 * size;
      const len = size * (0.05 + r3 * 0.14);
      const h = 1.2 + r3 * 2.2;

      ctx.fillStyle = "rgba(138,104,88,0.52)";
      ctx.fillRect(x, y, len, h);
      ctx.fillStyle = "rgba(32,19,15,0.55)";
      ctx.fillRect(x, y + h, len, h * 0.75);

      bCtx.fillStyle = "rgba(215,215,215,0.55)";
      bCtx.fillRect(x, y, len, h);
      bCtx.fillStyle = "rgba(45,45,45,0.6)";
      bCtx.fillRect(x, y + h, len, h * 0.75);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function drawSakuraFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
  seed: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  const hueShift = pseudoRandom(seed * 13.7);
  for (let p = 0; p < 5; p++) {
    ctx.save();
    ctx.rotate((p / 5) * Math.PI * 2 + (pseudoRandom(seed + p) - 0.5) * 0.12);

    const grad = ctx.createRadialGradient(0, -radius * 0.15, radius * 0.08, 0, -radius * 0.5, radius * 0.85);
    if (hueShift > 0.65) {
      grad.addColorStop(0, "rgba(235,140,170,0.98)");
      grad.addColorStop(0.55, "rgba(255,218,229,0.98)");
      grad.addColorStop(1, "rgba(255,246,249,0.98)");
    } else if (hueShift > 0.3) {
      grad.addColorStop(0, "rgba(224,118,154,0.98)");
      grad.addColorStop(0.5, "rgba(249,192,211,0.98)");
      grad.addColorStop(1, "rgba(255,233,240,0.98)");
    } else {
      grad.addColorStop(0, "rgba(208,98,136,0.98)");
      grad.addColorStop(0.5, "rgba(242,166,192,0.98)");
      grad.addColorStop(1, "rgba(255,219,231,0.98)");
    }

    // Notched sakura petal silhouette.
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-radius * 0.42, -radius * 0.28, -radius * 0.48, -radius * 0.9, -radius * 0.14, -radius * 1.0);
    ctx.lineTo(0, -radius * 0.82);
    ctx.lineTo(radius * 0.14, -radius * 1.0);
    ctx.bezierCurveTo(radius * 0.48, -radius * 0.9, radius * 0.42, -radius * 0.28, 0, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  // Soft center stamens.
  ctx.fillStyle = "rgba(182,70,106,0.9)";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
  ctx.fill();

  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2 + seed;
    const sx = Math.cos(a) * radius * 0.26;
    const sy = Math.sin(a) * radius * 0.26;
    ctx.strokeStyle = "rgba(218,120,148,0.75)";
    ctx.lineWidth = Math.max(0.8, radius * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,222,148,0.95)";
    ctx.beginPath();
    ctx.arc(sx, sy, radius * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function createSakuraClusterTexture(size: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const center = size * 0.5;

    // Fine twig lines binding the blossom spray together.
    ctx.strokeStyle = "rgba(74,48,40,0.92)";
    ctx.lineCap = "round";
    for (let t = 0; t < 5; t++) {
      const ang = (t / 5) * Math.PI * 2 + 0.3;
      const len = size * (0.2 + pseudoRandom(t * 9.1 + 1.2) * 0.16);
      ctx.lineWidth = Math.max(1.2, size * 0.01);
      ctx.beginPath();
      ctx.moveTo(center, center + size * 0.06);
      ctx.quadraticCurveTo(
        center + Math.cos(ang) * len * 0.55,
        center + Math.sin(ang) * len * 0.45,
        center + Math.cos(ang) * len,
        center + Math.sin(ang) * len
      );
      ctx.stroke();
    }

    // Back layer buds & smaller dark-pink flowers.
    const flowerCount = 24;
    for (let i = 0; i < flowerCount; i++) {
      const r1 = pseudoRandom(i * 17.3 + 2.1);
      const r2 = pseudoRandom(i * 31.9 + 5.4);
      const r3 = pseudoRandom(i * 43.1 + 7.8);
      const angle = r1 * Math.PI * 2;
      const dist = Math.pow(r2, 0.62) * size * 0.35;
      const fx = center + Math.cos(angle) * dist;
      const fy = center + Math.sin(angle) * dist * 0.9;
      const radius = size * (0.055 + r3 * 0.05);

      if (i % 6 === 0) {
        // Small unopened sakura bud.
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(angle);
        ctx.fillStyle = "rgba(218,108,144,0.95)";
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 0.42, radius * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        drawSakuraFlower(ctx, fx, fy, radius, r3 * Math.PI * 2, i * 3.7 + 1.1);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createCurvedBlossomCardGeometry(): THREE.PlaneGeometry {
  // Subtle dome curve avoids razor-flat silhouettes from side angles.
  const geo = new THREE.PlaneGeometry(1, 1, 2, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = -(x * x + y * y) * 0.28;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildMergedBranchesGeometry(specs: TubeSpec[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const alt = new THREE.Vector3(1, 0, 0);
  const vertex = new THREE.Vector3();
  const vNorm = new THREE.Vector3();

  let vertexOffset = 0;

  for (const spec of specs) {
    const curve = new THREE.CatmullRomCurve3(spec.points);
    const tSeg = spec.tubularSegments;
    const rSeg = spec.radialSegments;

    for (let i = 0; i <= tSeg; i++) {
      const t = i / tSeg;
      const point = curve.getPoint(t);
      curve.getTangent(t, tangent).normalize();

      const refAxis = Math.abs(tangent.dot(up)) > 0.92 ? alt : up;
      binormal.crossVectors(tangent, refAxis).normalize();
      normal.crossVectors(binormal, tangent).normalize();

      const radius = spec.rStart + (spec.rEnd - spec.rStart) * t;
      for (let j = 0; j <= rSeg; j++) {
        const theta = (j / rSeg) * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);

        vNorm
          .set(
            normal.x * cos + binormal.x * sin,
            normal.y * cos + binormal.y * sin,
            normal.z * cos + binormal.z * sin
          )
          .normalize();

        vertex.copy(point).addScaledVector(vNorm, radius);
        positions.push(vertex.x, vertex.y, vertex.z);
        normals.push(vNorm.x, vNorm.y, vNorm.z);
        uvs.push(j / rSeg, t * Math.max(1, curve.getLength() * 0.45));
      }
    }

    const row = rSeg + 1;
    for (let i = 0; i < tSeg; i++) {
      for (let j = 0; j < rSeg; j++) {
        const a = vertexOffset + i * row + j;
        const b = vertexOffset + (i + 1) * row + j;
        const c = vertexOffset + (i + 1) * row + (j + 1);
        const d = vertexOffset + i * row + (j + 1);
        indices.push(a, d, b, b, d, c);
      }
    }

    vertexOffset += (tSeg + 1) * row;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

function buildSakuraForestData(
  trees: LandscapeObject[],
  isMobile: boolean
): { branchSpecs: TubeSpec[]; blossomCards: BlossomCard[] } {
  const branchSpecs: TubeSpec[] = [];
  const blossomCards: BlossomCard[] = [];

  const trunkRadSeg = isMobile ? 5 : 6;
  const boughRadSeg = isMobile ? 4 : 5;
  const twigRadSeg = isMobile ? 3 : 4;
  const trunkTubSeg = isMobile ? 6 : 8;
  const boughTubSeg = isMobile ? 4 : 6;
  const twigTubSeg = isMobile ? 2 : 3;
  const cardsPerBoughTip = isMobile ? 5 : 9;
  const cardsPerTwigTip = isMobile ? 3 : 6;
  const crownCards = isMobile ? 6 : 10;

  trees.forEach((tree, tIdx) => {
    const s = tree.scale;
    const base = new THREE.Vector3(tree.pos[0], 0, tree.pos[2]);
    // Lean canopy gracefully inward toward the road center.
    const side = tree.pos[0] < 0 ? -1 : 1;
    const inward = -side;
    const seed = tIdx * 37.9 + 5.1;

    const r1 = pseudoRandom(seed + 1.1);
    const r2 = pseudoRandom(seed + 2.3);
    const r3 = pseudoRandom(seed + 3.7);
    const r4 = pseudoRandom(seed + 4.9);

    // Flared surface roots grounding the trunk in the soil.
    for (let rootIdx = 0; rootIdx < 3; rootIdx++) {
      const ang = (rootIdx / 3) * Math.PI * 2 + r1 * Math.PI;
      branchSpecs.push({
        points: [
          base
            .clone()
            .add(new THREE.Vector3(Math.cos(ang) * 0.65 * s, 0, Math.sin(ang) * 0.65 * s)),
          base
            .clone()
            .add(new THREE.Vector3(Math.cos(ang) * 0.25 * s, 0.32 * s, Math.sin(ang) * 0.25 * s)),
          base
            .clone()
            .add(new THREE.Vector3(Math.cos(ang) * 0.08 * s, 0.85 * s, Math.sin(ang) * 0.08 * s)),
        ],
        rStart: 0.22 * s,
        rEnd: 0.09 * s,
        tubularSegments: 3,
        radialSegments: twigRadSeg,
      });
    }

    // Smooth curved trunk leaning slightly toward the road so boughs (not trunks) arch overhead.
    const trunkHeight = (4.8 + r2 * 0.8) * s;
    const trunkPoints = [
      base.clone(),
      new THREE.Vector3(
        base.x + inward * (0.12 + r3 * 0.1) * s,
        trunkHeight * 0.34,
        base.z + (r1 - 0.5) * 0.3 * s
      ),
      new THREE.Vector3(
        base.x + inward * (0.38 + r4 * 0.18) * s,
        trunkHeight * 0.68,
        base.z + (r2 - 0.5) * 0.4 * s
      ),
      new THREE.Vector3(
        base.x + inward * (0.72 + r3 * 0.32) * s,
        trunkHeight,
        base.z + (r4 - 0.5) * 0.45 * s
      ),
    ];

    branchSpecs.push({
      points: trunkPoints,
      rStart: 0.4 * s,
      rEnd: 0.18 * s,
      tubularSegments: trunkTubSeg,
      radialSegments: trunkRadSeg,
    });

    const crownCurve = new THREE.CatmullRomCurve3(trunkPoints);
    const crownBase = crownCurve.getPoint(1);
    const forkBase = crownCurve.getPoint(0.76);

    const addBlossomSpray = (
      center: THREE.Vector3,
      spread: number,
      count: number,
      bSeed: number
    ) => {
      for (let p = 0; p < count; p++) {
        const pr1 = pseudoRandom(bSeed + p * 11.3);
        const pr2 = pseudoRandom(bSeed + p * 23.7);
        const pr3 = pseudoRandom(bSeed + p * 41.9);
        const ox = (pr1 - 0.5) * spread * 1.65;
        const oz = (pr2 - 0.5) * spread * 1.65;
        const oy = (pr3 - 0.42) * spread * 0.72;
        const pos = new THREE.Vector3(
          center.x + ox,
          center.y + oy,
          center.z + oz
        );

        const cardSize = (1.35 + pr2 * 1.05) * s;
        // Soft tinting over the painted flower texture to preserve delicate detail.
        const color =
          pos.y > 9.1 * s
            ? "#fff7fa"
            : pos.y > 7.7 * s
              ? pr1 > 0.4
                ? "#fae4ec"
                : "#fff3f7"
              : pr2 > 0.45
                ? "#e7b2c6"
                : "#d596ae";

        blossomCards.push({
          pos,
          scale: new THREE.Vector3(cardSize, cardSize * (0.85 + pr1 * 0.25), cardSize),
          rot: new THREE.Euler(
            (pr1 - 0.5) * 1.9,
            pr2 * Math.PI * 2,
            (pr3 - 0.5) * 1.3
          ),
          color,
        });
      }
    };

    // 5 primary arching boughs staying high over signs and framing the top edge of screen.
    const boughSpecs = [
      { dx: inward * (3.7 + r1 * 1.2), dy: 2.35 + r2 * 0.65, dz: 1.5 - r3 * 0.8, from: crownBase },
      { dx: inward * (3.0 + r4 * 1.1), dy: 2.95 + r1 * 0.85, dz: -1.7 + r2 * 0.9, from: crownBase },
      { dx: inward * (1.6 + r2 * 0.9), dy: 3.45 + r3 * 0.8, dz: 0.35 - r4 * 0.6, from: crownBase },
      { dx: side * (1.65 + r3 * 0.8), dy: 2.55 + r4 * 0.7, dz: 1.8 + r1 * 0.6, from: forkBase },
      { dx: side * (1.3 + r1 * 0.8), dy: 2.45 + r2 * 0.6, dz: -2.0 - r3 * 0.6, from: forkBase },
    ];

    boughSpecs.forEach((spec, bIdx) => {
      const bSeed = seed + bIdx * 53.1;
      const mid = spec.from.clone().add(
        new THREE.Vector3(
          spec.dx * 0.48 * s,
          spec.dy * 0.72 * s,
          spec.dz * 0.48 * s
        )
      );
      const tip = spec.from
        .clone()
        .add(new THREE.Vector3(spec.dx * s, spec.dy * s, spec.dz * s));

      branchSpecs.push({
        points: [spec.from, mid, tip],
        rStart: 0.16 * s,
        rEnd: 0.045 * s,
        tubularSegments: boughTubSeg,
        radialSegments: boughRadSeg,
      });

      addBlossomSpray(tip, 1.8 * s, cardsPerBoughTip, bSeed + 10);

      // Fine secondary upper twigs reaching past top of viewport.
      const twigCount = bIdx < 3 ? 2 : 1;
      for (let tw = 0; tw < twigCount; tw++) {
        const tr1 = pseudoRandom(bSeed + tw * 19.1 + 3.3);
        const tr2 = pseudoRandom(bSeed + tw * 29.3 + 6.7);
        const origin = tw === 0 ? mid : tip;
        const twigMid = origin.clone().add(
          new THREE.Vector3(
            (inward * 0.4 + (tr1 - 0.5) * 0.9) * s,
            (0.75 + tr2 * 0.45) * s,
            (tr2 - 0.5) * 1.0 * s
          )
        );
        const twigTip = origin.clone().add(
          new THREE.Vector3(
            (inward * 0.9 + (tr1 - 0.5) * 1.7) * s,
            (1.25 + tr2 * 0.95) * s,
            (tr2 - 0.5) * 1.9 * s
          )
        );

        branchSpecs.push({
          points: [origin, twigMid, twigTip],
          rStart: 0.06 * s,
          rEnd: 0.02 * s,
          tubularSegments: twigTubSeg,
          radialSegments: twigRadSeg,
        });

        addBlossomSpray(twigTip, 1.55 * s, cardsPerTwigTip, bSeed + tw * 31 + 20);
      }
    });

    // Sunlit overhead crown crest.
    const crest = crownBase
      .clone()
      .add(new THREE.Vector3(inward * 1.25 * s, 3.85 * s, 0));
    addBlossomSpray(crest, 2.1 * s, crownCards, seed + 300);

    // Flat fallen sakura petals resting along the roadside curb beneath each tree.
    const groundCount = isMobile ? 2 : 3;
    for (let f = 0; f < groundCount; f++) {
      const fr1 = pseudoRandom(seed + f * 61.3 + 9.1);
      const fr2 = pseudoRandom(seed + f * 73.9 + 4.4);
      const size = (1.1 + fr1 * 0.7) * s;
      blossomCards.push({
        pos: new THREE.Vector3(
          base.x + inward * (0.35 + fr1 * 1.15) * s,
          0.03 + f * 0.004,
          base.z + (fr2 - 0.5) * 2.8 * s
        ),
        scale: new THREE.Vector3(size, size, size),
        rot: new THREE.Euler(-Math.PI / 2, 0, fr1 * Math.PI * 2),
        color: f === 0 ? "#fae4ec" : "#fff5f8",
      });
    }
  });

  return { branchSpecs, blossomCards };
}

function SakuraForest({
  trees,
  isMobile,
}: {
  trees: LandscapeObject[];
  isMobile: boolean;
}) {
  const blossomRef = useRef<THREE.InstancedMesh>(null);
  const blossomGeo = useMemo(() => createCurvedBlossomCardGeometry(), []);

  const barkTextures = useMemo(
    () => createBarkTextures(isMobile ? 128 : 256),
    [isMobile]
  );
  const blossomTexture = useMemo(
    () => createSakuraClusterTexture(isMobile ? 256 : 512),
    [isMobile]
  );

  const { branchSpecs, blossomCards } = useMemo(
    () => buildSakuraForestData(trees, isMobile),
    [trees, isMobile]
  );

  const barkGeo = useMemo(
    () => buildMergedBranchesGeometry(branchSpecs),
    [branchSpecs]
  );

  useEffect(() => {
    return () => {
      barkTextures.map.dispose();
      barkTextures.bumpMap.dispose();
    };
  }, [barkTextures]);

  useEffect(() => {
    return () => {
      blossomTexture.dispose();
    };
  }, [blossomTexture]);

  useEffect(() => {
    return () => {
      barkGeo.dispose();
    };
  }, [barkGeo]);

  useEffect(() => {
    return () => {
      blossomGeo.dispose();
    };
  }, [blossomGeo]);

  useEffect(() => {
    const blossomMesh = blossomRef.current;
    if (!blossomMesh) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    blossomCards.forEach((card, i) => {
      dummy.position.copy(card.pos);
      dummy.rotation.copy(card.rot);
      dummy.scale.copy(card.scale);
      dummy.updateMatrix();
      blossomMesh.setMatrixAt(i, dummy.matrix);

      color.set(card.color);
      blossomMesh.setColorAt(i, color);
    });
    blossomMesh.instanceMatrix.needsUpdate = true;
    if (blossomMesh.instanceColor) blossomMesh.instanceColor.needsUpdate = true;
  }, [blossomCards]);

  return (
    <group>
      <mesh geometry={barkGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={barkTextures.map}
          bumpMap={barkTextures.bumpMap}
          bumpScale={0.08}
          roughness={0.92}
        />
      </mesh>
      <instancedMesh
        key={blossomCards.length}
        ref={blossomRef}
        args={[blossomGeo, undefined, blossomCards.length]}
        castShadow={!isMobile}
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          map={blossomTexture}
          alphaTest={0.45}
          side={THREE.DoubleSide}
          roughness={0.82}
          metalness={0}
        />
      </instancedMesh>
    </group>
  );
}

interface BuildingAssets {
  boxGeo: THREE.BoxGeometry;
  planeGeo: THREE.PlaneGeometry;
  coneGeo: THREE.ConeGeometry;
  cylinderGeo: THREE.CylinderGeometry;
  woodMat: THREE.MeshStandardMaterial;
  plasterMat: THREE.MeshStandardMaterial;
  roofMat: THREE.MeshStandardMaterial;
  vermilionMat: THREE.MeshStandardMaterial;
  concreteMat: THREE.MeshStandardMaterial;
  signMat: THREE.MeshStandardMaterial;
  windowLitMat: THREE.MeshStandardMaterial;
  windowLitSoftMat: THREE.MeshStandardMaterial;
  windowDarkMat: THREE.MeshStandardMaterial;
}

function createBuildingAssets(): BuildingAssets {
  return {
    boxGeo: new THREE.BoxGeometry(1, 1, 1),
    planeGeo: new THREE.PlaneGeometry(1, 1),
    coneGeo: new THREE.ConeGeometry(1, 1, 4),
    cylinderGeo: new THREE.CylinderGeometry(0.5, 1, 1, 6),
    woodMat: new THREE.MeshStandardMaterial({
      color: COLORS.BUILDING_WOOD,
      roughness: 0.85,
    }),
    plasterMat: new THREE.MeshStandardMaterial({
      color: COLORS.BUILDING_PLASTER,
      roughness: 0.85,
    }),
    roofMat: new THREE.MeshStandardMaterial({
      color: COLORS.BUILDING_ROOF,
      roughness: 0.78,
    }),
    vermilionMat: new THREE.MeshStandardMaterial({
      color: COLORS.BUILDING_VERMILION,
      roughness: 0.65,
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
    windowLitMat: new THREE.MeshStandardMaterial({
      color: COLORS.BUILDING_WINDOW_LIT,
      emissive: COLORS.BUILDING_WINDOW_LIT,
      emissiveIntensity: 0.45,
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
  assets.coneGeo.dispose();
  assets.cylinderGeo.dispose();
  assets.woodMat.dispose();
  assets.plasterMat.dispose();
  assets.roofMat.dispose();
  assets.vermilionMat.dispose();
  assets.concreteMat.dispose();
  assets.signMat.dispose();
  assets.windowLitMat.dispose();
  assets.windowLitSoftMat.dispose();
  assets.windowDarkMat.dispose();
}

function MachiyaBuilding({
  scale,
  assets,
}: {
  scale: number;
  assets: BuildingAssets;
}) {
  return (
    <group scale={[scale, scale, scale]}>
      <mesh
        position={[0, 1.6, 0]}
        scale={[5.4, 3.2, 4.4]}
        geometry={assets.boxGeo}
        material={assets.woodMat}
      />
      <mesh
        position={[0, 4.1, 0]}
        scale={[5.2, 1.9, 4.2]}
        geometry={assets.boxGeo}
        material={assets.plasterMat}
      />

      {/* Sloped tiled roof overhang */}
      <mesh
        position={[0, 5.55, 1.25]}
        rotation={[0.42, 0, 0]}
        scale={[6.4, 0.28, 3.2]}
        geometry={assets.boxGeo}
        material={assets.roofMat}
      />
      <mesh
        position={[0, 5.55, -1.25]}
        rotation={[-0.42, 0, 0]}
        scale={[6.4, 0.28, 3.2]}
        geometry={assets.boxGeo}
        material={assets.roofMat}
      />
      <mesh
        position={[0, 6.22, 0]}
        scale={[6.6, 0.35, 0.45]}
        geometry={assets.boxGeo}
        material={assets.roofMat}
      />

      {/* Lower wooden eave above shopfront */}
      <mesh
        position={[0, 3.15, 2.45]}
        rotation={[0.22, 0, 0]}
        scale={[5.8, 0.16, 1.1]}
        geometry={assets.boxGeo}
        material={assets.roofMat}
      />

      {/* Warm dusk-lit shoji windows facing the road */}
      <mesh
        position={[-1.3, 1.45, 2.22]}
        scale={[1.6, 1.4, 1]}
        geometry={assets.planeGeo}
        material={assets.windowLitMat}
      />
      <mesh
        position={[1.3, 1.45, 2.22]}
        scale={[1.6, 1.4, 1]}
        geometry={assets.planeGeo}
        material={assets.windowLitMat}
      />
      <mesh
        position={[0, 4.1, 2.12]}
        scale={[2.4, 0.95, 1]}
        geometry={assets.planeGeo}
        material={assets.windowLitSoftMat}
      />
    </group>
  );
}

function PagodaBuilding({
  scale,
  assets,
}: {
  scale: number;
  assets: BuildingAssets;
}) {
  const tiers = [
    { y: 1.5, width: 4.8, height: 3.0, roofWidth: 6.4 },
    { y: 4.5, width: 3.8, height: 2.5, roofWidth: 5.3 },
    { y: 7.0, width: 2.9, height: 2.1, roofWidth: 4.3 },
  ];

  return (
    <group scale={[scale, scale, scale]}>
      {tiers.map((tier, idx) => (
        <group key={idx} position={[0, tier.y, 0]}>
          <mesh
            scale={[tier.width, tier.height, tier.width]}
            geometry={assets.boxGeo}
            material={assets.plasterMat}
          />
          <mesh
            position={[0, 0, tier.width / 2 + 0.04]}
            scale={[tier.width * 0.85, 0.25, 0.08]}
            geometry={assets.boxGeo}
            material={assets.vermilionMat}
          />
          <mesh
            position={[0, tier.height / 2 + 0.35, 0]}
            rotation={[0, Math.PI / 4, 0]}
            scale={[tier.roofWidth * 0.72, 1.25, tier.roofWidth * 0.72]}
            geometry={assets.coneGeo}
            material={assets.roofMat}
          />
        </group>
      ))}

      <mesh
        position={[0, 9.6, 0]}
        scale={[0.16, 2.2, 0.16]}
        geometry={assets.cylinderGeo}
        material={assets.vermilionMat}
      />
    </group>
  );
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
}: BuildingObject & { assets: BuildingAssets }) => {
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      {variant === "machiya" && (
        <MachiyaBuilding scale={scale} assets={assets} />
      )}
      {variant === "pagoda" && <PagodaBuilding scale={scale} assets={assets} />}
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
  const backClear = 2;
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

function generateSakuraTrees(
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
    const rot = r4 * Math.PI * 2;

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
  billboardDistance,
}: {
  roadLength?: number;
  isMobile?: boolean;
  billboardDistance?: number;
}) {
  const scenery: SceneryData = useMemo(() => {
    const length = roadLength + 20;
    const densityRatio = Math.max(1, roadLength / SCENE_CONFIG.ROAD_LENGTH);
    const treeCount = Math.round(LANDSCAPE.TREE_COUNT * densityRatio);
    const buildingCount = Math.round(LANDSCAPE.BUILDING_COUNT * densityRatio);

    return {
      trees: generateSakuraTrees(length, treeCount, isMobile, billboardDistance),
      buildings: generateJapaneseBuildings(length, buildingCount),
    };
  }, [roadLength, isMobile, billboardDistance]);

  const buildingAssets = useMemo(() => createBuildingAssets(), []);

  useEffect(() => {
    return () => {
      disposeBuildingAssets(buildingAssets);
    };
  }, [buildingAssets]);

  return (
    <group>
      <GroundPlane roadLength={roadLength} />

      <SakuraForest trees={scenery.trees} isMobile={isMobile} />

      {scenery.buildings.map((data, i) => (
        <JapaneseBuilding
          key={`building-${i}`}
          {...data}
          assets={buildingAssets}
        />
      ))}
    </group>
  );
}
