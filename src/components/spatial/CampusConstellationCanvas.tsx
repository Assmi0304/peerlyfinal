import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface TileSeed {
  baseX: number;
  baseY: number;
  baseZ: number;
  ampX: number;
  ampY: number;
  ampZ: number;
  freqX: number;
  freqY: number;
  phase: number;
  rotX: number;
  rotY: number;
  scale: number;
}

interface PulseTraveler {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
}

const TILE_COUNT = 48;
const MAX_LINE_SEGMENTS = 96;
const LINK_DISTANCE_SQ = 3.6 * 3.6;

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false };
  }
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
    return { supported: false, isSoftwareGl: false };
  }

  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }

    let rendererName = '';
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugExt) {
      const raw = gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL);
      rendererName = typeof raw === 'string' ? raw : '';
    }

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

function createTechTileSeeds(): TileSeed[] {
  const seeds: TileSeed[] = [];
  for (let i = 0; i < TILE_COUNT; i++) {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const jitterX = ((i * 37) % 100) / 100 - 0.5;
    const jitterY = ((i * 53) % 100) / 100 - 0.5;
    const depth = -2.2 - ((i * 29) % 70) / 10;

    seeds.push({
      baseX: (col - 3.5) * 2.4 + jitterX * 1.1,
      baseY: (row - 2.5) * 2.1 + jitterY * 0.9,
      baseZ: depth,
      ampX: 0.22 + (i % 4) * 0.06,
      ampY: 0.26 + (i % 5) * 0.06,
      ampZ: 0.16 + (i % 3) * 0.06,
      freqX: 0.28 + (i % 6) * 0.04,
      freqY: 0.24 + (i % 5) * 0.045,
      phase: i * 0.68,
      rotX: ((i % 7) - 3) * 0.08,
      rotY: ((i % 5) - 2) * 0.12,
      scale: 0.72 + (i % 4) * 0.16,
    });
  }
  return seeds;
}

export const CampusConstellationCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) {
      setWebglReady(false);
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = mediaQuery.matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x03050a);
    scene.fog = new THREE.FogExp2(0x03050a, 0.062);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 60);
    camera.position.set(0, 0.4, 8.6);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // Studio architecture lighting
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x050814, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.35);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const cobaltAccent = new THREE.PointLight(0x2563ff, 3.2, 24);
    cobaltAccent.position.set(3.0, 1.4, 2.5);
    scene.add(cobaltAccent);

    const emeraldAccent = new THREE.PointLight(0x10b981, 1.4, 18);
    emeraldAccent.position.set(-4.2, -1.8, 0.8);
    scene.add(emeraldAccent);

    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Grounded Engineering Blueprint Floor Grid (signals software/architecture workspace, not space)
    const blueprintGrid = new THREE.GridHelper(34, 34, 0x2563ff, 0x111a2e);
    blueprintGrid.position.set(0, -3.5, -3.5);
    const gridMaterials = Array.isArray(blueprintGrid.material)
      ? blueprintGrid.material
      : [blueprintGrid.material];
    for (const m of gridMaterials) {
      m.transparent = true;
      m.opacity = 0.22;
      disposables.push(m);
    }
    disposables.push(blueprintGrid.geometry);
    scene.add(blueprintGrid);

    // 2. Main 3D Team-Collaboration & Tech-Stack Hub Assembly
    const teamHubGroup = new THREE.Group();
    const updateHubAnchor = (viewportWidth: number, viewportHeight: number) => {
      const aspect = viewportWidth / Math.max(viewportHeight, 1);
      if (aspect >= 1.05) {
        teamHubGroup.position.set(2.55, -0.15, -1.9);
        teamHubGroup.scale.setScalar(1);
      } else {
        teamHubGroup.position.set(0, 0.75, -3.1);
        teamHubGroup.scale.setScalar(0.76);
      }
    };
    updateHubAnchor(width, height);
    scene.add(teamHubGroup);

    // Collaborative round table plinth
    const plinthGeo = new THREE.CylinderGeometry(1.75, 1.9, 0.14, 48);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      metalness: 0.75,
      roughness: 0.28,
      envMapIntensity: 1.2,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.65;
    teamHubGroup.add(plinth);
    disposables.push(plinthGeo, plinthMat);

    // Glowing architectural table rim
    const tableRimGeo = new THREE.TorusGeometry(1.78, 0.016, 12, 72);
    const tableRimMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563ff,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.2,
    });
    const tableRim = new THREE.Mesh(tableRimGeo, tableRimMat);
    tableRim.rotation.x = Math.PI / 2;
    tableRim.position.y = -0.58;
    teamHubGroup.add(tableRim);
    disposables.push(tableRimGeo, tableRimMat);

    // Layered Floating Tech-Stack Modules above the team table (Backend -> API -> UI -> AI)
    const stackLayerGroup = new THREE.Group();
    teamHubGroup.add(stackLayerGroup);

    const stackSlabGeo = new THREE.BoxGeometry(1.22, 0.075, 0.84);
    const stackEdgesGeo = new THREE.EdgesGeometry(stackSlabGeo);
    const stackLayersMeta = [
      { y: -0.12, color: 0x1e3a8a, edgeColor: 0x3b82f6 }, // Infra / DB
      { y: 0.14, color: 0x1d4ed8, edgeColor: 0x60a5fa },  // API / Services
      { y: 0.40, color: 0x0f766e, edgeColor: 0x34d399 },  // AI / Match Engine
      { y: 0.66, color: 0x0284c7, edgeColor: 0x38bdf8 },  // Product UI Layer
    ];
    disposables.push(stackSlabGeo, stackEdgesGeo);

    const stackSlabs: THREE.Group[] = [];
    stackLayersMeta.forEach((layer, idx) => {
      const layerContainer = new THREE.Group();
      layerContainer.position.y = layer.y;
      layerContainer.rotation.y = idx * 0.16;

      const slabMat = new THREE.MeshStandardMaterial({
        color: layer.color,
        metalness: 0.65,
        roughness: 0.24,
        transparent: true,
        opacity: 0.78,
        envMapIntensity: 1.25,
      });
      const slabMesh = new THREE.Mesh(stackSlabGeo, slabMat);
      const edgeMat = new THREE.LineBasicMaterial({
        color: layer.edgeColor,
        transparent: true,
        opacity: 0.75,
      });
      const edgeLines = new THREE.LineSegments(stackEdgesGeo, edgeMat);

      layerContainer.add(slabMesh, edgeLines);
      stackLayerGroup.add(layerContainer);
      stackSlabs.push(layerContainer);
      disposables.push(slabMat, edgeMat);
    });

    // 4 Stylized Peer Builder Nodes gathered around the squad hub (Frontend, Backend, ML, Design)
    const headGeo = new THREE.SphereGeometry(0.15, 20, 20);
    const torsoGeo = new THREE.CapsuleGeometry(0.16, 0.24, 6, 16);
    const baseRingGeo = new THREE.TorusGeometry(0.24, 0.012, 8, 32);
    disposables.push(headGeo, torsoGeo, baseRingGeo);

    const peerRoles = [
      { angle: 0.35, color: 0x2563ff, emissive: 0x1d4ed8 },   // Backend Lead
      { angle: 1.92, color: 0x38bdf8, emissive: 0x0284c7 },   // Frontend Lead
      { angle: 3.49, color: 0x10b981, emissive: 0x059669 },   // ML Engineer
      { angle: 5.06, color: 0x818cf8, emissive: 0x4f46e5 },   // Product Designer
    ];

    const peerPositions: THREE.Vector3[] = [];
    const peerAvatars: THREE.Group[] = [];

    peerRoles.forEach((role) => {
      const radius = 1.48;
      const px = Math.cos(role.angle) * radius;
      const pz = Math.sin(role.angle) * radius;
      peerPositions.push(new THREE.Vector3(px, -0.15, pz));

      const avatarGroup = new THREE.Group();
      avatarGroup.position.set(px, -0.34, pz);
      avatarGroup.lookAt(0, -0.34, 0);

      const mat = new THREE.MeshStandardMaterial({
        color: role.color,
        emissive: role.emissive,
        emissiveIntensity: 0.35,
        metalness: 0.55,
        roughness: 0.28,
      });
      const ringMat = new THREE.MeshStandardMaterial({
        color: role.color,
        emissive: role.emissive,
        emissiveIntensity: 0.65,
      });
      disposables.push(mat, ringMat);

      const torso = new THREE.Mesh(torsoGeo, mat);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.y = 0.36;

      const padRing = new THREE.Mesh(baseRingGeo, ringMat);
      padRing.rotation.x = Math.PI / 2;
      padRing.position.y = -0.22;

      avatarGroup.add(torso, head, padRing);
      teamHubGroup.add(avatarGroup);
      peerAvatars.push(avatarGroup);
    });

    // Curved Connection Bridges between teammates & into the central tech stack
    const bridgeArcMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x2563ff,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.65,
    });
    disposables.push(bridgeArcMat);

    const pulseTravelers: PulseTraveler[] = [];
    const hubCenterTarget = new THREE.Vector3(0, 0.25, 0);

    peerPositions.forEach((pos, idx) => {
      const nextPos = peerPositions[(idx + 1) % peerPositions.length];

      // Peer-to-peer collaboration bridge
      const midPeer = pos.clone().add(nextPos).multiplyScalar(0.5);
      midPeer.y += 0.52;
      const peerCurve = new THREE.CatmullRomCurve3([pos.clone(), midPeer, nextPos.clone()]);
      const peerTubeGeo = new THREE.TubeGeometry(peerCurve, 28, 0.012, 8, false);
      const peerTube = new THREE.Mesh(peerTubeGeo, bridgeArcMat);
      teamHubGroup.add(peerTube);
      disposables.push(peerTubeGeo);
      pulseTravelers.push({ curve: peerCurve, speed: 0.26 + idx * 0.03, offset: idx * 0.25 });

      // Peer-to-stack commit arc
      const midStack = pos.clone().lerp(hubCenterTarget, 0.5);
      midStack.y += 0.58;
      const stackCurve = new THREE.CatmullRomCurve3([pos.clone(), midStack, hubCenterTarget.clone()]);
      const stackTubeGeo = new THREE.TubeGeometry(stackCurve, 24, 0.01, 8, false);
      const stackTube = new THREE.Mesh(stackTubeGeo, bridgeArcMat);
      teamHubGroup.add(stackTube);
      disposables.push(stackTubeGeo);
      pulseTravelers.push({ curve: stackCurve, speed: 0.34, offset: idx * 0.22 + 0.1 });
    });

    // Glowing data/connection signal packets gliding along the collaboration arcs
    const packetGeo = new THREE.SphereGeometry(0.045, 12, 12);
    const packetMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x60a5fa,
      emissiveIntensity: 1.4,
    });
    const packetInstanced = new THREE.InstancedMesh(packetGeo, packetMat, pulseTravelers.length);
    packetInstanced.frustumCulled = false;
    teamHubGroup.add(packetInstanced);
    disposables.push(packetGeo, packetMat);

    // 3. Moving 3D Tech-Stack Card Matrix Field + Network Links across Background
    const tileSeeds = createTechTileSeeds();
    const tileGeo = new THREE.BoxGeometry(0.52, 0.34, 0.035);
    const tileMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x172554,
      emissiveIntensity: 0.38,
      metalness: 0.78,
      roughness: 0.26,
      transparent: true,
      opacity: 0.85,
    });
    const instancedTiles = new THREE.InstancedMesh(tileGeo, tileMat, TILE_COUNT);
    instancedTiles.frustumCulled = false;

    const tilePalette = [
      new THREE.Color(0x1e3a8a),
      new THREE.Color(0x2563ff),
      new THREE.Color(0x0284c7),
      new THREE.Color(0x1e293b),
    ];
    for (let i = 0; i < TILE_COUNT; i++) {
      instancedTiles.setColorAt(i, tilePalette[i % tilePalette.length]);
    }
    if (instancedTiles.instanceColor) {
      instancedTiles.instanceColor.needsUpdate = true;
    }
    scene.add(instancedTiles);
    disposables.push(tileGeo, tileMat);

    // Pre-allocated connection edges linking nearby tech-stack modules
    const linePositions = new Float32Array(MAX_LINE_SEGMENTS * 6);
    const lineGeo = new THREE.BufferGeometry();
    const linePosAttr = new THREE.BufferAttribute(linePositions, 3);
    linePosAttr.setUsage(THREE.DynamicDrawUsage);
    lineGeo.setAttribute('position', linePosAttr);
    lineGeo.setDrawRange(0, 0);

    const lineMat = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.22,
    });
    const linkSegments = new THREE.LineSegments(lineGeo, lineMat);
    linkSegments.frustumCulled = false;
    scene.add(linkSegments);
    disposables.push(lineGeo, lineMat);

    // Pre-allocated scratch math objects (zero GC per frame)
    const _dummy = new THREE.Object3D();
    const _curvePt = new THREE.Vector3();
    const tilePosX = new Float32Array(TILE_COUNT);
    const tilePosY = new Float32Array(TILE_COUNT);
    const tilePosZ = new Float32Array(TILE_COUNT);

    let targetPointerX = 0;
    let targetPointerY = 0;
    let targetScrollRatio = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let smoothScroll = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetPointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      targetPointerY = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      targetScrollRatio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(entry.contentRect.width, 1);
      const nextH = Math.max(entry.contentRect.height, 1);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
      updateHubAnchor(nextW, nextH);
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const rawGl = renderer.getContext();
    const gl2 = typeof WebGL2RenderingContext !== 'undefined' && rawGl instanceof WebGL2RenderingContext
      ? rawGl
      : null;

    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      if (!gl2) {
        timeoutId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        timeoutId = window.setTimeout(cb, 80);
        return;
      }
      gl2.flush();
      const poll = () => {
        if (disposed) {
          gl2.deleteSync(sync);
          return;
        }
        const status = gl2.clientWaitSync(sync, 0, 0);
        if (status === gl2.TIMEOUT_EXPIRED) {
          timeoutId = window.setTimeout(poll, 16);
        } else {
          gl2.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      poll();
    };

    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (dt: number) => {
      elapsed += dt;

      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetPointerX, 4.2, dt);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetPointerY, 4.2, dt);
      smoothScroll = THREE.MathUtils.damp(smoothScroll, targetScrollRatio, 3.8, dt);

      camera.position.x = smoothPointerX * 0.55;
      camera.position.y = 0.4 + smoothPointerY * 0.35 - smoothScroll * 1.4;
      camera.position.z = 8.6 - smoothScroll * 1.05;
      camera.lookAt(0.35 * (1 - smoothScroll * 0.6), -0.25 - smoothScroll * 1.0, -1.8);

      // Gentle slow rotation of the collaborative team-hub assembly
      teamHubGroup.rotation.y = elapsed * 0.16;

      // Subtle breathing of the layered tech-stack modules
      for (let i = 0; i < stackSlabs.length; i++) {
        const layer = stackSlabs[i];
        layer.position.y = stackLayersMeta[i].y + Math.sin(elapsed * 1.3 + i * 0.85) * 0.045;
        layer.rotation.y = i * 0.16 + Math.sin(elapsed * 0.45 + i) * 0.08;
      }

      // Subtle idle bob on the 4 peer builder avatars
      for (let i = 0; i < peerAvatars.length; i++) {
        peerAvatars[i].position.y = -0.34 + Math.sin(elapsed * 1.4 + i * 1.4) * 0.035;
      }

      // Advance luminous connection packets along the squad & stack arcs
      for (let i = 0; i < pulseTravelers.length; i++) {
        const traveler = pulseTravelers[i];
        const t = (elapsed * traveler.speed + traveler.offset) % 1;
        traveler.curve.getPointAt(t, _curvePt);
        _dummy.position.copy(_curvePt);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        packetInstanced.setMatrixAt(i, _dummy.matrix);
      }
      packetInstanced.instanceMatrix.needsUpdate = true;

      // Animate drifting 3D tech-stack cards
      for (let i = 0; i < TILE_COUNT; i++) {
        const s = tileSeeds[i];
        const nx = s.baseX + Math.sin(elapsed * s.freqX + s.phase) * s.ampX;
        const ny = s.baseY + Math.cos(elapsed * s.freqY + s.phase * 1.1) * s.ampY;
        const nz = s.baseZ + Math.sin(elapsed * 0.2 + s.phase) * s.ampZ;

        tilePosX[i] = nx;
        tilePosY[i] = ny;
        tilePosZ[i] = nz;

        _dummy.position.set(nx, ny, nz);
        _dummy.rotation.set(
          s.rotX + Math.sin(elapsed * 0.35 + s.phase) * 0.09,
          s.rotY + Math.cos(elapsed * 0.3 + s.phase) * 0.14,
          0
        );
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        instancedTiles.setMatrixAt(i, _dummy.matrix);
      }
      instancedTiles.instanceMatrix.needsUpdate = true;

      // Update dynamic architectural link lines between nearby tech tiles
      let segCount = 0;
      for (let i = 0; i < TILE_COUNT && segCount < MAX_LINE_SEGMENTS; i++) {
        const ax = tilePosX[i];
        const ay = tilePosY[i];
        const az = tilePosZ[i];
        for (let j = i + 1; j < TILE_COUNT && segCount < MAX_LINE_SEGMENTS; j++) {
          const dx = ax - tilePosX[j];
          const dy = ay - tilePosY[j];
          const dz = az - tilePosZ[j];
          if (dx * dx + dy * dy + dz * dz < LINK_DISTANCE_SQ) {
            const offset = segCount * 6;
            linePositions[offset] = ax;
            linePositions[offset + 1] = ay;
            linePositions[offset + 2] = az;
            linePositions[offset + 3] = tilePosX[j];
            linePositions[offset + 4] = tilePosY[j];
            linePositions[offset + 5] = tilePosZ[j];
            segCount++;
          }
        }
      }
      lineGeo.setDrawRange(0, segCount * 2);
      linePosAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed || prefersReducedMotion) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!contextLost) {
        renderFrame(dt);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    renderFrame(0.016);
    if (!prefersReducedMotion) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (!prefersReducedMotion) {
        lastTime = performance.now();
        tick();
      }
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (timeoutId) window.clearTimeout(timeoutId);
      mediaQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      for (const item of disposables) {
        item.dispose();
      }
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#03050A]"
    >
      {!webglReady && (
        <div
          className="absolute inset-0 bg-radial from-[#2563FF]/12 via-[#03050A] to-[#03050A]"
          aria-hidden="true"
        />
      )}
      {/* Soft edge vignette so foreground copy stays high-contrast across scroll */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#03050A]/35 via-transparent to-[#03050A]/80 pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
};
