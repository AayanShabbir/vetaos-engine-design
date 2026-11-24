/**
 * VetaOS Engine — Zero-Dependency Offline Binary glTF 2.0 (.glb) Loader
 * Parses GLB 2.0 JSON + BIN chunks into Three.js Groups with full PBR & Physical Glass support.
 * Supports: POSITION, NORMAL, TEXCOORD_0, indices, node TRS/matrix hierarchy,
 * pbrMetallicRoughness, KHR_materials_clearcoat, KHR_materials_transmission,
 * KHR_materials_ior, and KHR_materials_emissive_strength.
 */

import * as THREE from 'three';

const GLB_MAGIC = 0x46546c67; // 'glTF'
const CHUNK_JSON = 0x4e4f534a; // 'JSON'
const CHUNK_BIN = 0x004e4942; // 'BIN\0'

const TYPE_COMPONENTS = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16,
};

const COMPONENT_ARRAY = {
  5120: { Ctor: Int8Array, size: 1, max: 127 },
  5121: { Ctor: Uint8Array, size: 1, max: 255 },
  5122: { Ctor: Int16Array, size: 2, max: 32767 },
  5123: { Ctor: Uint16Array, size: 2, max: 65535 },
  5125: { Ctor: Uint32Array, size: 4, max: 4294967295 },
  5126: { Ctor: Float32Array, size: 4, max: 1 },
};

function readAccessorData(gltf, binBuffer, accessorIndex) {
  const accessor = gltf.accessors?.[accessorIndex];
  if (!accessor) return null;

  const numComponents = TYPE_COMPONENTS[accessor.type] || 1;
  const comp = COMPONENT_ARRAY[accessor.componentType];
  if (!comp) {
    throw new Error(`Unsupported glTF componentType: ${accessor.componentType}`);
  }

  const count = accessor.count || 0;
  const totalElements = count * numComponents;

  if (accessor.bufferView === undefined) {
    return {
      array: new comp.Ctor(totalElements),
      itemSize: numComponents,
      normalized: Boolean(accessor.normalized),
    };
  }

  const bv = gltf.bufferViews[accessor.bufferView];
  const bvOffset = bv.byteOffset || 0;
  const accOffset = accessor.byteOffset || 0;
  const byteStride = bv.byteStride || 0;
  const elementByteSize = numComponents * comp.size;

  // Tightly packed fast path
  if (!byteStride || byteStride === elementByteSize) {
    const start = bvOffset + accOffset;
    const sliced = binBuffer.slice(start, start + totalElements * comp.size);
    return {
      array: new comp.Ctor(sliced),
      itemSize: numComponents,
      normalized: Boolean(accessor.normalized),
    };
  }

  // Interleaved strided bufferView path
  const view = new DataView(binBuffer, bvOffset, bv.byteLength);
  const out = new comp.Ctor(totalElements);
  for (let i = 0; i < count; i += 1) {
    const itemBase = accOffset + i * byteStride;
    for (let c = 0; c < numComponents; c += 1) {
      const off = itemBase + c * comp.size;
      let val = 0;
      switch (accessor.componentType) {
        case 5120:
          val = view.getInt8(off);
          break;
        case 5121:
          val = view.getUint8(off);
          break;
        case 5122:
          val = view.getInt16(off, true);
          break;
        case 5123:
          val = view.getUint16(off, true);
          break;
        case 5125:
          val = view.getUint32(off, true);
          break;
        case 5126:
        default:
          val = view.getFloat32(off, true);
          break;
      }
      out[i * numComponents + c] = val;
    }
  }

  return {
    array: out,
    itemSize: numComponents,
    normalized: Boolean(accessor.normalized),
  };
}

function buildMaterial(gltfMat) {
  if (!gltfMat) {
    return new THREE.MeshStandardMaterial({
      color: 0x8ea0b5,
      metalness: 0.85,
      roughness: 0.25,
    });
  }

  const pbr = gltfMat.pbrMetallicRoughness || {};
  const baseFactor = pbr.baseColorFactor || [1, 1, 1, 1];
  const metallic = pbr.metallicFactor ?? 1.0;
  const roughness = pbr.roughnessFactor ?? 1.0;
  const emissiveFactor = gltfMat.emissiveFactor || [0, 0, 0];
  const ext = gltfMat.extensions || {};

  const clearcoatExt = ext.KHR_materials_clearcoat;
  const transExt = ext.KHR_materials_transmission;
  const emissiveExt = ext.KHR_materials_emissive_strength;
  const iorExt = ext.KHR_materials_ior;

  const baseColor = new THREE.Color().setRGB(
    baseFactor[0],
    baseFactor[1],
    baseFactor[2],
    THREE.SRGBColorSpace
  );
  const emissive = new THREE.Color().setRGB(
    emissiveFactor[0],
    emissiveFactor[1],
    emissiveFactor[2],
    THREE.SRGBColorSpace
  );

  const alpha = baseFactor[3] ?? 1.0;
  const transmission = transExt?.transmissionFactor ?? 0;
  const isTransparent =
    gltfMat.alphaMode === 'BLEND' || alpha < 0.99 || transmission > 0.05;

  const isPhysical = Boolean(clearcoatExt || transExt || iorExt);
  const common = {
    name: gltfMat.name || '',
    color: baseColor,
    metalness: metallic,
    roughness,
    emissive,
    emissiveIntensity: emissiveExt?.emissiveStrength ?? 1.0,
    transparent: isTransparent,
    opacity: transmission > 0.05 ? Math.max(0.32, alpha) : alpha,
    depthWrite: !isTransparent,
    side: gltfMat.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
  };

  if (isPhysical) {
    return new THREE.MeshPhysicalMaterial({
      ...common,
      clearcoat: clearcoatExt?.clearcoatFactor ?? 0.3,
      clearcoatRoughness: clearcoatExt?.clearcoatRoughnessFactor ?? 0.1,
      ior: iorExt?.ior ?? 1.5,
      reflectivity: 0.9,
      transmission: transmission > 0.05 ? Math.min(0.85, transmission) : 0,
      thickness: transmission > 0.05 ? 0.35 : 0,
      envMapIntensity: 1.45,
    });
  }

  return new THREE.MeshStandardMaterial({
    ...common,
    envMapIntensity: 1.3,
  });
}

function buildPrimitiveGeometry(gltf, binBuffer, prim) {
  const geom = new THREE.BufferGeometry();
  const attrs = prim.attributes || {};

  if (attrs.POSITION !== undefined) {
    const pos = readAccessorData(gltf, binBuffer, attrs.POSITION);
    if (pos) {
      geom.setAttribute('position', new THREE.BufferAttribute(pos.array, pos.itemSize, pos.normalized));
    }
  }
  if (attrs.NORMAL !== undefined) {
    const norm = readAccessorData(gltf, binBuffer, attrs.NORMAL);
    if (norm) {
      geom.setAttribute('normal', new THREE.BufferAttribute(norm.array, norm.itemSize, norm.normalized));
    }
  }
  if (attrs.TEXCOORD_0 !== undefined) {
    const uv = readAccessorData(gltf, binBuffer, attrs.TEXCOORD_0);
    if (uv) {
      geom.setAttribute('uv', new THREE.BufferAttribute(uv.array, uv.itemSize, uv.normalized));
    }
  }
  if (prim.indices !== undefined) {
    const idx = readAccessorData(gltf, binBuffer, prim.indices);
    if (idx) {
      geom.setIndex(new THREE.BufferAttribute(idx.array, 1));
    }
  }
  if (!geom.getAttribute('normal')) {
    geom.computeVertexNormals();
  }
  geom.computeBoundingSphere();
  return geom;
}

export function parseGLB(arrayBuffer) {
  if (!(arrayBuffer instanceof ArrayBuffer) || arrayBuffer.byteLength < 20) {
    throw new Error('Invalid GLB buffer');
  }

  const headerView = new DataView(arrayBuffer, 0, 12);
  const magic = headerView.getUint32(0, true);
  const version = headerView.getUint32(4, true);
  if (magic !== GLB_MAGIC || version !== 2) {
    throw new Error(`Unsupported GLB header: magic=0x${magic.toString(16)}, version=${version}`);
  }

  let offset = 12;
  let gltf = null;
  let binBuffer = new ArrayBuffer(0);

  while (offset + 8 <= arrayBuffer.byteLength) {
    const chunkView = new DataView(arrayBuffer, offset, 8);
    const chunkLength = chunkView.getUint32(0, true);
    const chunkType = chunkView.getUint32(4, true);
    const dataStart = offset + 8;
    const dataEnd = Math.min(arrayBuffer.byteLength, dataStart + chunkLength);

    if (chunkType === CHUNK_JSON) {
      const jsonText = new TextDecoder('utf-8').decode(new Uint8Array(arrayBuffer, dataStart, dataEnd - dataStart));
      gltf = JSON.parse(jsonText);
    } else if (chunkType === CHUNK_BIN) {
      binBuffer = arrayBuffer.slice(dataStart, dataEnd);
    }
    offset = dataStart + chunkLength;
  }

  if (!gltf) {
    throw new Error('GLB missing JSON chunk');
  }

  const materials = (gltf.materials || []).map(buildMaterial);
  const defaultMaterial = buildMaterial(null);

  const meshNodesCache = (gltf.meshes || []).map((meshDef) => {
    const primEntries = (meshDef.primitives || []).map((prim) => {
      const geometry = buildPrimitiveGeometry(gltf, binBuffer, prim);
      const material = prim.material !== undefined ? materials[prim.material] || defaultMaterial : defaultMaterial;
      return { geometry, material, mode: prim.mode ?? 4 };
    });
    return { name: meshDef.name || '', primEntries };
  });

  function buildNode(nodeIdx) {
    const nodeDef = gltf.nodes?.[nodeIdx];
    const obj = new THREE.Group();
    if (!nodeDef) return obj;
    if (nodeDef.name) obj.name = nodeDef.name;

    if (Array.isArray(nodeDef.matrix) && nodeDef.matrix.length === 16) {
      const mat4 = new THREE.Matrix4().fromArray(nodeDef.matrix);
      mat4.decompose(obj.position, obj.quaternion, obj.scale);
    } else {
      if (Array.isArray(nodeDef.translation)) {
        obj.position.fromArray(nodeDef.translation);
      }
      if (Array.isArray(nodeDef.rotation)) {
        obj.quaternion.fromArray(nodeDef.rotation);
      }
      if (Array.isArray(nodeDef.scale)) {
        obj.scale.fromArray(nodeDef.scale);
      }
    }

    if (nodeDef.mesh !== undefined) {
      const meshEntry = meshNodesCache[nodeDef.mesh];
      if (meshEntry) {
        meshEntry.primEntries.forEach(({ geometry, material, mode }) => {
          if (mode === 1) {
            obj.add(new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: material.color })));
          } else {
            const mesh = new THREE.Mesh(geometry, material.clone());
            mesh.castShadow = false;
            mesh.receiveShadow = false;
            obj.add(mesh);
          }
        });
      }
    }

    if (Array.isArray(nodeDef.children)) {
      nodeDef.children.forEach((childIdx) => {
        obj.add(buildNode(childIdx));
      });
    }

    return obj;
  }

  const rootGroup = new THREE.Group();
  const sceneIndex = gltf.scene ?? 0;
  const sceneDef = gltf.scenes?.[sceneIndex];
  const rootNodes = sceneDef?.nodes || (gltf.nodes ? [0] : []);
  rootNodes.forEach((idx) => {
    rootGroup.add(buildNode(idx));
  });

  return rootGroup;
}

const modelCache = new Map();

export async function loadGLB(url) {
  if (!modelCache.has(url)) {
    modelCache.set(
      url,
      (async () => {
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`Failed to fetch GLB ${url}: HTTP ${res.status}`);
        }
        const buffer = await res.arrayBuffer();
        return parseGLB(buffer);
      })()
    );
  }
  const template = await modelCache.get(url);
  const clone = template.clone(true);
  clone.traverse((child) => {
    if (child.isMesh && child.material) {
      child.material = child.material.clone();
      child.userData.baseOpacity = child.material.opacity ?? 1;
      child.userData.baseEmissiveIntensity = child.material.emissiveIntensity ?? 1;
    }
  });
  return clone;
}
