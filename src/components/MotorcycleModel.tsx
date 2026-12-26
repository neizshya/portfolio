"use client";

import { useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import * as THREE from "three";

const MOTORCYCLE_MODEL_PATH = "/models/motorcycle.glb";

export function MotorcycleModel(props: ThreeElements["group"]) {
  const { scene } = useGLTF(MOTORCYCLE_MODEL_PATH);

  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = true;

        const mat = child.material;
        if (mat instanceof THREE.MeshStandardMaterial && mat.map) {
          mat.map.anisotropy = 4;
          mat.map.generateMipmaps = true;
        }
      }
    });
  }, [scene]);

  return <primitive {...props} object={scene} scale={props.scale ?? 1.35} />;
}

useGLTF.preload(MOTORCYCLE_MODEL_PATH);
