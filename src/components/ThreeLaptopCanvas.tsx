import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type ActiveHandle = 'circuits' | 'pixels' | 'keyframe';
export type CameraPreset = 'front' | 'angled' | 'top';

interface ThreeLaptopCanvasProps {
  activeHandle: ActiveHandle;
  cameraPreset: CameraPreset;
}

const CAMERA_PRESET_TARGETS: Record<CameraPreset, { yaw: number; pitch: number }> = {
  front: { yaw: 0, pitch: 0.02 },
  angled: { yaw: -0.34, pitch: 0.08 },
  top: { yaw: 0.14, pitch: 0.3 },
};

function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createStickerTexture(kind: 'esp32' | 'badge2026'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 128);

  if (kind === 'esp32') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(10, 14, 236, 100, 24);
    ctx.fill();

    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.roundRect(18, 22, 220, 84, 18);
    ctx.fill();

    // IC pin legs along top and bottom edge
    ctx.fillStyle = '#5EEAD4';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(38 + i * 32, 16, 10, 8);
      ctx.fillRect(38 + i * 32, 104, 10, 8);
    }

    ctx.fillStyle = '#5EEAD4';
    ctx.font = '700 32px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ESP32', 128, 56);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 18px "DM Sans", sans-serif';
    ctx.fillText('TELKOM · S5', 128, 86);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(16, 14, 224, 100, 50);
    ctx.fill();

    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.roundRect(24, 22, 208, 84, 42);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 34px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2026', 128, 64);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function paintScreenCanvas(
  ctx: CanvasRenderingContext2D,
  mode: ActiveHandle,
  phase: number,
) {
  const w = 1024;
  const h = 640;

  ctx.fillStyle = '#0D2B3B';
  ctx.fillRect(0, 0, w, h);

  // Subtle composition grid inside screen
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Top software bar inside laptop screen
  ctx.fillStyle = '#081F2C';
  ctx.fillRect(0, 0, w, 58);

  const labelMap: Record<ActiveHandle, string> = {
    circuits: 'OSCILLOSCOPE CH1 · ESP32 / PID SIGNAL',
    pixels: 'AFTER EFFECTS COMP · 1080P 60FPS',
    keyframe: 'CIRCUITS & PIXELS · HYBRID WORKSPACE',
  };
  ctx.fillStyle = mode === 'pixels' ? '#C7D2FE' : '#5EEAD4';
  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelMap[mode], 32, 29);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('ARUVI · 2026', w - 32, 29);

  // Center-top oscilloscope waveform
  const waveAlpha = mode === 'circuits' || mode === 'keyframe' ? 0.95 : 0.35;
  ctx.strokeStyle = `rgba(94, 234, 212, ${waveAlpha})`;
  ctx.lineWidth = mode === 'circuits' ? 5 : 3;
  ctx.beginPath();
  for (let x = 40; x <= w - 40; x += 6) {
    const t = (x - 40) / 85 + phase;
    const amp = mode === 'circuits' ? 58 : 34;
    const y = 240 + Math.sin(t * 1.4) * amp + Math.cos(t * 0.55) * 18;
    if (x === 40) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Secondary PID step-response curve
  ctx.strokeStyle =
    mode === 'keyframe' ? 'rgba(253, 164, 175, 0.85)' : 'rgba(129, 140, 248, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 40; x <= w - 40; x += 8) {
    const norm = (x - 40) / (w - 80);
    const damped = Math.exp(-norm * 3.8) * Math.cos(norm * 14 - phase * 0.5);
    const y = 245 - (1 - damped) * 44;
    if (x === 40) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Bottom After Effects timeline dock
  ctx.fillStyle = '#092230';
  ctx.fillRect(0, 448, w, 192);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, 448, w, 2);

  const tracks = [
    { y: 478, x: 76, width: 320, color: '#4338CA', name: 'MV_Comp_Main' },
    { y: 526, x: 185, width: 410, color: '#E11D48', name: 'Kinetic_Type_FX' },
    { y: 574, x: 112, width: 360, color: '#047857', name: 'Sensor_Telemetry' },
  ];

  tracks.forEach((track) => {
    ctx.fillStyle = track.color;
    ctx.globalAlpha = mode === 'pixels' || mode === 'keyframe' ? 0.95 : 0.6;
    ctx.beginPath();
    ctx.roundRect(track.x, track.y, track.width, 32, 8);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 16px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(track.name, track.x + 14, track.y + 16);
  });

  // Animated playhead scrub line
  const playheadX = 140 + ((Math.sin(phase * 0.45) + 1) * 0.5) * 680;
  ctx.strokeStyle = '#E11D48';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(playheadX, 450);
  ctx.lineTo(playheadX, 624);
  ctx.stroke();

  ctx.fillStyle = '#E11D48';
  ctx.beginPath();
  ctx.moveTo(playheadX - 10, 450);
  ctx.lineTo(playheadX + 10, 450);
  ctx.lineTo(playheadX, 466);
  ctx.closePath();
  ctx.fill();
}

export function ThreeLaptopCanvas({ activeHandle, cameraPreset }: ThreeLaptopCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<ActiveHandle>(activeHandle);
  const presetRef = useRef<CameraPreset>(cameraPreset);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    modeRef.current = activeHandle;
  }, [activeHandle]);

  useEffect(() => {
    presetRef.current = cameraPreset;
  }, [cameraPreset]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 16 / 10, 0.1, 60);
    camera.position.set(0, 2.2, 6.2);

    // Studio three-point lighting + warm desk bounce
    const hemiLight = new THREE.HemisphereLight('#E0F2FE', '#D9B06C', 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFFBEB', 1.5);
    keyLight.position.set(-4, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#5EEAD4', 2.4, 16);
    rimLight.position.set(4.2, 3.2, -1.8);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight('#818CF8', 1.4, 14);
    fillLight.position.set(-4.5, 1.8, 2.5);
    scene.add(fillLight);

    const rig = new THREE.Group();
    scene.add(rig);

    // Warm desk surface matching the reference cover
    const deskGeo = new THREE.BoxGeometry(11.5, 0.3, 6.4);
    const deskMat = new THREE.MeshStandardMaterial({
      color: '#D6AB68',
      roughness: 0.78,
      metalness: 0.04,
    });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.set(0, -0.18, 0.35);
    desk.receiveShadow = true;
    rig.add(desk);

    const deskTrimGeo = new THREE.BoxGeometry(11.52, 0.08, 6.42);
    const deskTrimMat = new THREE.MeshStandardMaterial({
      color: '#B5853E',
      roughness: 0.65,
    });
    const deskTrim = new THREE.Mesh(deskTrimGeo, deskTrimMat);
    deskTrim.position.set(0, -0.34, 0.35);
    rig.add(deskTrim);

    // Laptop assembly
    const laptop = new THREE.Group();
    laptop.position.set(-0.08, 0, 0.25);
    rig.add(laptop);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: '#8EB5C9',
      roughness: 0.36,
      metalness: 0.42,
    });

    const darkAlumMat = new THREE.MeshStandardMaterial({
      color: '#1E3A4A',
      roughness: 0.52,
      metalness: 0.3,
    });

    // Lower deck with rounded extruded bevel
    const baseShape = createRoundedRectShape(3.9, 2.55, 0.16);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    });
    baseGeo.rotateX(Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
    baseMesh.position.set(0, 0.11, 0);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    laptop.add(baseMesh);

    // Keyboard recessed well
    const wellGeo = new THREE.BoxGeometry(3.38, 0.02, 1.24);
    const wellMesh = new THREE.Mesh(wellGeo, darkAlumMat);
    wellMesh.position.set(0, 0.145, -0.34);
    laptop.add(wellMesh);

    // Sculpted 3D keycaps via InstancedMesh
    const keyGeo = new THREE.BoxGeometry(0.21, 0.032, 0.18);
    const keyMat = new THREE.MeshStandardMaterial({
      color: '#2B4C5E',
      roughness: 0.55,
      metalness: 0.15,
    });
    const rows = 5;
    const cols = 13;
    const keysInstanced = new THREE.InstancedMesh(keyGeo, keyMat, rows * cols);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dummy.position.set(-1.5 + c * 0.25, 0.164, -0.8 + r * 0.225);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        keysInstanced.setMatrixAt(idx++, dummy.matrix);
      }
    }
    keysInstanced.instanceMatrix.needsUpdate = true;
    laptop.add(keysInstanced);

    // Recessed glass trackpad
    const trackpadGeo = new THREE.BoxGeometry(1.16, 0.015, 0.68);
    const trackpadMat = new THREE.MeshStandardMaterial({
      color: '#B8D6E4',
      roughness: 0.25,
      metalness: 0.25,
    });
    const trackpad = new THREE.Mesh(trackpadGeo, trackpadMat);
    trackpad.position.set(0, 0.145, 0.72);
    laptop.add(trackpad);

    // Palmrest stickers (ESP32 left, 2026 right)
    const espTexture = createStickerTexture('esp32');
    const espMat = new THREE.MeshStandardMaterial({
      map: espTexture,
      transparent: true,
      roughness: 0.45,
    });
    const espSticker = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.42), espMat);
    espSticker.rotation.x = -Math.PI / 2;
    espSticker.rotation.z = 0.08;
    espSticker.position.set(-1.32, 0.153, 0.74);
    laptop.add(espSticker);

    const badgeTexture = createStickerTexture('badge2026');
    const badgeMat = new THREE.MeshStandardMaterial({
      map: badgeTexture,
      transparent: true,
      roughness: 0.45,
    });
    const badgeSticker = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.38), badgeMat);
    badgeSticker.rotation.x = -Math.PI / 2;
    badgeSticker.rotation.z = -0.1;
    badgeSticker.position.set(1.32, 0.153, 0.74);
    laptop.add(badgeSticker);

    // Hinge cylinder
    const hingeGeo = new THREE.CylinderGeometry(0.055, 0.055, 2.75, 16);
    hingeGeo.rotateZ(Math.PI / 2);
    const hinge = new THREE.Mesh(hingeGeo, darkAlumMat);
    hinge.position.set(0, 0.16, -1.25);
    laptop.add(hinge);

    // Open screen lid pivoted at hinge
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.16, -1.25);
    lidPivot.rotation.x = -0.17;
    laptop.add(lidPivot);

    const lidShape = createRoundedRectShape(3.9, 2.48, 0.14);
    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.025,
    });
    const lidMesh = new THREE.Mesh(lidGeo, chassisMat);
    lidMesh.position.set(0, 1.26, -0.05);
    lidMesh.castShadow = true;
    lidPivot.add(lidMesh);

    // Dark screen bezel
    const bezelGeo = new THREE.PlaneGeometry(3.68, 2.28);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: '#0D2633',
      roughness: 0.35,
      metalness: 0.1,
    });
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.set(0, 1.27, 0.056);
    lidPivot.add(bezelMesh);

    // Dynamic CanvasTexture display
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 1024;
    screenCanvas.height = 640;
    const screenCtx = screenCanvas.getContext('2d')!;
    paintScreenCanvas(screenCtx, modeRef.current, 0);

    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.anisotropy = 4;

    const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.48, 2.12), screenMat);
    screenMesh.position.set(0, 1.29, 0.062);
    lidPivot.add(screenMesh);

    // Stamp Aruvi monochrome white logo on back of lid (visible when orbiting)
    const textureLoader = new THREE.TextureLoader();
    const logoTex = textureLoader.load('/logo-white.png');
    logoTex.colorSpace = THREE.SRGBColorSpace;
    const backLogo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.68),
      new THREE.MeshBasicMaterial({ map: logoTex, transparent: true }),
    );
    backLogo.rotation.y = Math.PI;
    backLogo.position.set(0, 1.28, -0.082);
    lidPivot.add(backLogo);

    // Stylized indigo desk tumbler on the right back corner (nodding to reference prop)
    const tumblerGroup = new THREE.Group();
    tumblerGroup.position.set(2.92, 0, -0.35);
    rig.add(tumblerGroup);

    const cupMat = new THREE.MeshStandardMaterial({
      color: '#5B5FEF',
      roughness: 0.48,
      metalness: 0.12,
    });
    const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.35, 1.65, 28), cupMat);
    cupBody.position.y = 0.82;
    cupBody.castShadow = true;
    tumblerGroup.add(cupBody);

    const cupLidMat = new THREE.MeshStandardMaterial({
      color: '#F1F5F9',
      roughness: 0.35,
    });
    const cupLid = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.5, 0.18, 28), cupLidMat);
    cupLid.position.y = 1.68;
    tumblerGroup.add(cupLid);

    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.62, 12),
      new THREE.MeshStandardMaterial({ color: '#E11D48', roughness: 0.4 }),
    );
    straw.position.set(-0.08, 2.02, 0.04);
    straw.rotation.z = 0.2;
    tumblerGroup.add(straw);

    // Interactive camera controls (drag + subtle pointer parallax + preset transitions)
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let dragYawOffset = 0;
    let dragPitchOffset = 0;
    let hoverYaw = 0;
    let hoverPitch = 0;
    let currentYaw = 0;
    let currentPitch = 0.02;
    let lastPreset: CameraPreset = presetRef.current;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (isDragging) {
        const dx = (e.clientX - lastX) / Math.max(rect.width, 1);
        const dy = (e.clientY - lastY) / Math.max(rect.height, 1);
        lastX = e.clientX;
        lastY = e.clientY;
        dragYawOffset = THREE.MathUtils.clamp(dragYawOffset + dx * 2.1, -0.58, 0.58);
        dragPitchOffset = THREE.MathUtils.clamp(dragPitchOffset + dy * 1.1, -0.14, 0.36);
      } else if (!reducedMotion) {
        const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        hoverYaw = nx * 0.14;
        hoverPitch = ny * 0.08;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
    };

    const onPointerLeave = () => {
      hoverYaw = 0;
      hoverPitch = 0;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const handleResize = () => {
      const width = container.clientWidth || 640;
      const height = container.clientHeight || 420;
      camera.aspect = width / height;
      // Pull camera back slightly on narrower mobile widths so the laptop never clips
      camera.fov = width < 520 ? 39 : 31;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let frameId = 0;
    let phase = 0;
    let lastDrawTime = 0;

    const animate = (now: number) => {
      frameId = window.requestAnimationFrame(animate);

      if (presetRef.current !== lastPreset) {
        lastPreset = presetRef.current;
        dragYawOffset = 0;
        dragPitchOffset = 0;
      }

      const presetTarget = CAMERA_PRESET_TARGETS[presetRef.current];
      const targetYaw = THREE.MathUtils.clamp(
        presetTarget.yaw + dragYawOffset + hoverYaw,
        -0.65,
        0.65,
      );
      const targetPitch = THREE.MathUtils.clamp(
        presetTarget.pitch + dragPitchOffset + hoverPitch,
        -0.12,
        0.42,
      );

      const lerpFactor = reducedMotion ? 0.25 : 0.08;
      currentYaw += (targetYaw - currentYaw) * lerpFactor;
      currentPitch += (targetPitch - currentPitch) * lerpFactor;

      const radius = 7.15;
      camera.position.x = Math.sin(currentYaw) * radius;
      camera.position.z = Math.cos(currentYaw) * radius;
      camera.position.y = 2.35 + currentPitch * 4.2;
      camera.lookAt(0, 0.92, -0.25);

      // Update live display texture at ~24fps to keep CPU/GPU crisp and cool
      if (now - lastDrawTime > 42) {
        if (!reducedMotion) {
          phase += 0.09;
        }
        paintScreenCanvas(screenCtx, modeRef.current, phase);
        screenTexture.needsUpdate = true;
        lastDrawTime = now;
      }

      renderer.render(scene, camera);
    };

    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      espTexture.dispose();
      badgeTexture.dispose();
      screenTexture.dispose();
      logoTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-[360px] w-full flex-col items-center justify-center rounded-[24px] border-2 border-white/25 bg-[#0F3142] p-6 text-center text-white sm:h-[440px]">
        <p className="font-display text-xl font-bold text-[#5EEAD4]">
          Preview 3D Laptop Tidak Tersedia di Browser Ini
        </p>
        <p className="mt-2 max-w-md text-sm text-white/80">
          WebGL sedang nonaktif. Semua bagian portofolio dan proyek di bawah tetap berjalan normal.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Model 3D interaktif laptop meja kerja Aruvi dengan layar osiloskop dan timeline After Effects. Geser untuk memutar sudut pandang."
      className="h-[350px] w-full cursor-grab active:cursor-grabbing sm:h-[440px] lg:h-[500px]"
    />
  );
}
