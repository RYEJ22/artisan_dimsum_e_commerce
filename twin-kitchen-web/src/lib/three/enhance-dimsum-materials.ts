import * as THREE from "three";

type OrganicTextureKind = "dough" | "meat" | "lumpia" | "bamboo";

/**
 * Deterministic LCG pseudo-random generator so procedural bump textures
 * never rely on Math.random() and render consistently across sessions.
 */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createOrganicNoiseBumpTexture(kind: OrganicTextureKind): THREE.CanvasTexture | null {
  if (typeof document === "undefined") {
    return null;
  }
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  const imageData = ctx.createImageData(size, size);
  const data = imageData.data;

  const seedMap: Record<OrganicTextureKind, number> = {
    dough: 101,
    meat: 203,
    lumpia: 307,
    bamboo: 409,
  };
  const nextRand = createSeededRng(seedMap[kind]);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const nx = x / size;
      const ny = y / size;
      let val = 128;

      if (kind === "dough") {
        // Fine steamed wonton skin micro-pores
        const wave = Math.sin(nx * Math.PI * 16) * Math.cos(ny * Math.PI * 16) * 14;
        const grain = (nextRand() - 0.5) * 38;
        val = 128 + wave + grain;
      } else if (kind === "meat") {
        // Coarse granular minced chicken & shrimp texture
        const chunk =
          Math.sin(nx * Math.PI * 12 + ny * Math.PI * 6) * 28 +
          Math.cos(ny * Math.PI * 14 - nx * Math.PI * 4) * 24;
        const grit = (nextRand() - 0.5) * 65;
        val = 128 + chunk + grit;
      } else if (kind === "lumpia") {
        // Crinkled fried/steamed tofu skin ripples
        const crinkle =
          Math.sin((nx * 10 + Math.sin(ny * Math.PI * 4) * 0.4) * Math.PI * 2) * 32 +
          Math.cos((ny * 12 + Math.cos(nx * Math.PI * 3) * 0.4) * Math.PI * 2) * 24;
        const fine = (nextRand() - 0.5) * 34;
        val = 128 + crinkle + fine;
      } else {
        // Directional natural bamboo fibers
        const fiber =
          Math.sin(nx * Math.PI * 42) * 26 +
          Math.sin(nx * Math.PI * 18 + Math.sin(ny * Math.PI * 2) * 1.5) * 18;
        const grain = (nextRand() - 0.5) * 26;
        val = 128 + fiber + grain;
      }

      const clamped = Math.max(0, Math.min(255, Math.round(val)));
      data[idx] = clamped;
      data[idx + 1] = clamped;
      data[idx + 2] = clamped;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  if (kind === "dough") {
    texture.repeat.set(3, 3);
  } else if (kind === "meat") {
    texture.repeat.set(4, 4);
  } else if (kind === "lumpia") {
    texture.repeat.set(3, 3);
  } else {
    texture.repeat.set(4, 2);
  }
  texture.needsUpdate = true;
  return texture;
}

function createChiliOilPhysicalMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    name: "Mat_ChiliOil_Enhanced",
    color: new THREE.Color("#C93414"),
    roughness: 0.07,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    transmission: 0.72,
    thickness: 0.35,
    ior: 1.47,
    attenuationColor: new THREE.Color("#8A1405"),
    attenuationDistance: 0.6,
    envMapIntensity: 1.35,
  });
}

function createHakauSkinPhysicalMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    name: "Mat_HakauSkin_Enhanced",
    color: new THREE.Color("#FAF6EE"),
    roughness: 0.24,
    metalness: 0,
    transmission: 0.62,
    thickness: 0.45,
    ior: 1.42,
    sheen: 0.35,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color("#FFF4E0"),
    attenuationColor: new THREE.Color("#F5DFCE"),
    attenuationDistance: 0.8,
    envMapIntensity: 1.1,
  });
}

/**
 * Enhances Twin Kitchen GLB materials with procedural RepeatWrapping bumpMaps
 * and physical translucent shaders for Chili Oil & Hakau skin.
 * Returns a cleanup callback to dispose newly allocated GPU textures & materials.
 */
export function enhanceDimsumMaterials(root: THREE.Object3D): () => void {
  const createdTextures: THREE.CanvasTexture[] = [];
  const createdMaterials: THREE.Material[] = [];

  const textureCache: Partial<Record<OrganicTextureKind, THREE.CanvasTexture>> = {};
  const getBumpTexture = (kind: OrganicTextureKind): THREE.CanvasTexture | null => {
    const cached = textureCache[kind];
    if (cached) {
      return cached;
    }
    const created = createOrganicNoiseBumpTexture(kind);
    if (created) {
      textureCache[kind] = created;
      createdTextures.push(created);
    }
    return created;
  };

  let sharedChiliOilMat: THREE.MeshPhysicalMaterial | null = null;
  let sharedHakauMat: THREE.MeshPhysicalMaterial | null = null;

  const transformMaterial = (mat: THREE.Material): THREE.Material => {
    const matName = mat.name;

    if (matName === "Mat_ChiliOil") {
      if (!sharedChiliOilMat) {
        sharedChiliOilMat = createChiliOilPhysicalMaterial();
        createdMaterials.push(sharedChiliOilMat);
      }
      return sharedChiliOilMat;
    }

    if (matName === "Mat_HakauSkin") {
      if (!sharedHakauMat) {
        sharedHakauMat = createHakauSkinPhysicalMaterial();
        createdMaterials.push(sharedHakauMat);
      }
      return sharedHakauMat;
    }

    if (mat instanceof THREE.MeshStandardMaterial) {
      if (matName === "Mat_SiomaySkin") {
        const bump = getBumpTexture("dough");
        if (bump) {
          mat.bumpMap = bump;
          mat.bumpScale = 0.012;
          mat.needsUpdate = true;
        }
      } else if (matName === "Mat_SiomayFilling") {
        const bump = getBumpTexture("meat");
        if (bump) {
          mat.bumpMap = bump;
          mat.bumpScale = 0.024;
          mat.needsUpdate = true;
        }
      } else if (matName === "Mat_LumpiaSkin") {
        const bump = getBumpTexture("lumpia");
        if (bump) {
          mat.bumpMap = bump;
          mat.bumpScale = 0.022;
          mat.needsUpdate = true;
        }
      } else if (matName === "Mat_Bamboo") {
        const bump = getBumpTexture("bamboo");
        if (bump) {
          mat.bumpMap = bump;
          mat.bumpScale = 0.018;
          mat.needsUpdate = true;
        }
      }
    }

    return mat;
  };

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) {
      return;
    }
    obj.castShadow = true;
    obj.receiveShadow = true;

    const currentMat: unknown = obj.material;
    if (Array.isArray(currentMat)) {
      const nextList: THREE.Material[] = [];
      for (const item of currentMat) {
        if (item instanceof THREE.Material) {
          nextList.push(transformMaterial(item));
        }
      }
      if (nextList.length > 0) {
        obj.material = nextList;
      }
    } else if (currentMat instanceof THREE.Material) {
      obj.material = transformMaterial(currentMat);
    }
  });

  return () => {
    for (const tex of createdTextures) {
      tex.dispose();
    }
    for (const mat of createdMaterials) {
      mat.dispose();
    }
  };
}
