"use client";

import { ChevronLeft, ChevronRight, LocateFixed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

type Theme = "light" | "dark";

type TopologyNode = {
  label: string;
  kicker: string;
  summary: string;
  practices: readonly string[];
};

type SystemTopologyProps = {
  nodes: readonly TopologyNode[];
  hint: string;
  selectedLabel: string;
  practicesLabel: string;
  routeLabel: string;
  previousLabel: string;
  nextLabel: string;
  recenterLabel: string;
  theme: Theme;
};

type TopologyRuntime = {
  focus: (index: number) => void;
  applyTheme: (theme: Theme) => void;
};

const nodePositions = [
  [-4.2, -0.55, 0.45],
  [-2.85, 0.95, -0.7],
  [-1.45, -0.05, 0.85],
  [0, 0.85, -0.35],
  [1.45, -0.45, -0.95],
  [2.85, 0.8, 0.55],
  [4.2, -0.35, 0.15],
] as const;

const routeEdges = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
] as const;

const secondaryEdges = [
  [1, 4],
  [3, 6],
] as const;

function makeNumberSprite(index: number, isLight: boolean) {
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 128;
  labelCanvas.height = 64;
  const context = labelCanvas.getContext("2d");
  if (!context) {
    return null;
  }

  context.clearRect(0, 0, 128, 64);
  context.fillStyle = isLight ? "rgba(9, 55, 65, 0.9)" : "rgba(226, 248, 252, 0.92)";
  context.font = "500 25px monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(String(index + 1).padStart(2, "0"), 64, 34);

  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.7, 0.35, 1);
  return sprite;
}

function positionVector(index: number) {
  const position = nodePositions[index];
  return new THREE.Vector3(position[0], position[1], position[2]);
}

export default function SystemTopology({
  nodes,
  hint,
  selectedLabel,
  practicesLabel,
  routeLabel,
  previousLabel,
  nextLabel,
  recenterLabel,
  theme,
}: SystemTopologyProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const runtimeRef = useRef<TopologyRuntime | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) {
      return;
    }

    const isLightAtStart = document.documentElement.dataset.theme === "light";
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(-3.25, 0.7, 6.8);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isLightAtStart ? 0.9 : 1.08;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.rotateSpeed = 0.46;
    controls.zoomSpeed = 0.55;
    controls.zoomToCursor = false;
    controls.minDistance = 5.6;
    controls.maxDistance = 7.8;
    controls.minPolarAngle = Math.PI * 0.31;
    controls.maxPolarAngle = Math.PI * 0.64;
    controls.minAzimuthAngle = -0.48;
    controls.maxAzimuthAngle = 0.48;
    controls.target.copy(positionVector(0));

    const topology = new THREE.Group();
    scene.add(topology);

    const nodeMeshes: THREE.Mesh[] = [];
    const nodeGroups: THREE.Group[] = [];
    const nodeMaterials: THREE.MeshStandardMaterial[] = [];
    const cageMaterials: THREE.MeshBasicMaterial[] = [];
    const haloMaterials: THREE.MeshBasicMaterial[] = [];
    const labelMaterials: THREE.SpriteMaterial[] = [];
    const routeMaterials: THREE.LineBasicMaterial[] = [];
    const secondaryMaterials: THREE.LineBasicMaterial[] = [];
    const signalMaterials: THREE.MeshBasicMaterial[] = [];
    const hitGeometry = new THREE.SphereGeometry(0.46, 24, 24);

    nodePositions.forEach((position, index) => {
      const group = new THREE.Group();
      group.position.set(position[0], position[1], position[2]);
      topology.add(group);
      nodeGroups.push(group);

      const coreMaterial = new THREE.MeshStandardMaterial({
        color: index === 0 || index === 6 ? 0xe5a84f : index === 4 ? 0x67c99c : 0x66cae8,
        emissive: index === 0 || index === 6 ? 0x5a3107 : index === 4 ? 0x0a4a31 : 0x08394b,
        emissiveIntensity: isLightAtStart ? 0.28 : 0.72,
        roughness: 0.24,
        metalness: 0.48,
      });
      nodeMaterials.push(coreMaterial);

      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(index === 0 ? 0.29 : 0.22, 2), coreMaterial);
      core.userData.nodeIndex = index;
      group.add(core);
      nodeMeshes.push(core);

      const cageMaterial = new THREE.MeshBasicMaterial({
        color: index === 0 || index === 6 ? 0xe5a84f : 0x7bdff5,
        wireframe: true,
        transparent: true,
        opacity: isLightAtStart ? 0.32 : 0.2,
      });
      cageMaterials.push(cageMaterial);
      const cage = new THREE.Mesh(
        new THREE.IcosahedronGeometry(index === 0 ? 0.5 : 0.39, 1),
        cageMaterial,
      );
      cage.rotation.set(index * 0.18, index * 0.3, index * 0.11);
      group.add(cage);

      const haloMaterial = new THREE.MeshBasicMaterial({
        color: index === 0 || index === 6 ? 0xe5a84f : 0x7bdff5,
        transparent: true,
        opacity: isLightAtStart ? 0.38 : 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      haloMaterials.push(haloMaterial);
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(index === 0 ? 0.58 : 0.47, 0.012, 8, 64),
        haloMaterial,
      );
      halo.rotation.set(Math.PI * 0.42, index * 0.46, index * 0.21);
      group.add(halo);

      const hitArea = new THREE.Mesh(
        hitGeometry,
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
      );
      hitArea.userData.nodeIndex = index;
      group.add(hitArea);
      nodeMeshes.push(hitArea);

      const label = makeNumberSprite(index, isLightAtStart);
      if (label) {
        label.position.set(0, 0.62, 0);
        label.userData.nodeIndex = index;
        labelMaterials.push(label.material);
        group.add(label);
      }
    });

    const makeCurve = (from: number, to: number, secondary = false) => {
      const start = positionVector(from);
      const end = positionVector(to);
      const midpoint = start.clone().lerp(end, 0.5);
      midpoint.z += secondary ? -0.7 : from % 2 === 0 ? 0.42 : -0.34;
      midpoint.y += secondary ? -0.16 : 0.1;
      return new THREE.QuadraticBezierCurve3(start, midpoint, end);
    };

    const routeCurves = routeEdges.map(([from, to], index) => {
      const curve = makeCurve(from, to);
      const material = new THREE.LineBasicMaterial({
        color: isLightAtStart ? 0x0a6578 : 0x98eaff,
        transparent: true,
        opacity: index === 0 ? 0.82 : isLightAtStart ? 0.28 : 0.2,
      });
      routeMaterials.push(material);
      const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(52));
      topology.add(new THREE.Line(geometry, material));
      return curve;
    });

    secondaryEdges.forEach(([from, to]) => {
      const curve = makeCurve(from, to, true);
      const material = new THREE.LineBasicMaterial({
        color: isLightAtStart ? 0x315f68 : 0x6898a4,
        transparent: true,
        opacity: isLightAtStart ? 0.14 : 0.1,
      });
      secondaryMaterials.push(material);
      topology.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(44)),
          material,
        ),
      );
    });

    const signalGeometry = new THREE.SphereGeometry(0.052, 12, 12);
    const signals = routeCurves.map((curve, index) => {
      const material = new THREE.MeshBasicMaterial({
        color: isLightAtStart ? 0x075b6d : 0xe2faff,
        transparent: true,
        opacity: index === 0 ? 1 : 0.34,
      });
      signalMaterials.push(material);
      const signal = new THREE.Mesh(signalGeometry, material);
      signal.userData = { curve, offset: index / routeCurves.length };
      topology.add(signal);
      return signal;
    });

    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 110;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let index = 0; index < particleCount; index += 1) {
      particlePositions[index * 3] = (Math.random() - 0.5) * 12;
      particlePositions[index * 3 + 1] = (Math.random() - 0.5) * 5;
      particlePositions[index * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: isLightAtStart ? 0x176a7a : 0x9bdff5,
      size: isLightAtStart ? 0.022 : 0.018,
      transparent: true,
      opacity: isLightAtStart ? 0.28 : 0.26,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    scene.add(new THREE.HemisphereLight(0xc4f4ff, isLightAtStart ? 0xd8d2c5 : 0x07100d, 1.9));
    const keyLight = new THREE.PointLight(0x82dff6, 24, 22);
    keyLight.position.set(-3, 4, 5);
    scene.add(keyLight);
    const warmLight = new THREE.PointLight(0xffb95f, 15, 18);
    warmLight.position.set(4, -2, 4);
    scene.add(warmLight);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredIndex = -1;
    let currentIndex = 0;
    let isVisible = true;
    let animationFrame = 0;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let isFocusing = true;
    let currentTheme: Theme = isLightAtStart ? "light" : "dark";
    const desiredTarget = positionVector(0);
    const desiredCamera = desiredTarget.clone().add(new THREE.Vector3(0.7, 0.65, 6.45));
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateJourneyState = () => {
      const isLight = currentTheme === "light";
      nodeGroups.forEach((group, index) => {
        const active = index === currentIndex;
        const completed = index < currentIndex;
        group.userData.baseScale = active ? 1.26 : completed ? 1.04 : 0.9;
        nodeMaterials[index].emissiveIntensity = active
          ? isLight ? 0.72 : 1.35
          : completed
            ? isLight ? 0.36 : 0.78
            : isLight ? 0.2 : 0.46;
        cageMaterials[index].opacity = active
          ? isLight ? 0.62 : 0.44
          : isLight ? 0.28 : 0.16;
        haloMaterials[index].opacity = active
          ? isLight ? 0.7 : 0.52
          : isLight ? 0.25 : 0.16;
      });

      routeMaterials.forEach((material, index) => {
        const completed = index < currentIndex;
        const current = index === currentIndex;
        material.opacity = completed ? 0.72 : current ? 0.92 : isLight ? 0.24 : 0.16;
        material.color.set(completed || current
          ? isLight ? 0x075f72 : 0xa5edff
          : isLight ? 0x55777e : 0x44656d);
      });

      signalMaterials.forEach((material, index) => {
        material.opacity = index <= currentIndex ? 1 : 0.2;
      });
    };

    const focusNode = (index: number) => {
      currentIndex = THREE.MathUtils.clamp(index, 0, nodePositions.length - 1);
      desiredTarget.copy(positionVector(currentIndex));
      const sideBias = currentIndex % 2 === 0 ? 0.72 : -0.58;
      desiredCamera.copy(desiredTarget).add(new THREE.Vector3(sideBias, 0.68, 6.45));
      isFocusing = true;
      updateJourneyState();
    };

    const applyTheme = (nextTheme: Theme) => {
      currentTheme = nextTheme;
      const isLight = nextTheme === "light";
      renderer.toneMappingExposure = isLight ? 0.9 : 1.08;
      particleMaterial.color.set(isLight ? 0x176a7a : 0x9bdff5);
      particleMaterial.opacity = isLight ? 0.28 : 0.26;
      particleMaterial.size = isLight ? 0.022 : 0.018;
      secondaryMaterials.forEach((material) => {
        material.color.set(isLight ? 0x315f68 : 0x6898a4);
        material.opacity = isLight ? 0.14 : 0.1;
      });
      signalMaterials.forEach((material) => {
        material.color.set(isLight ? 0x075b6d : 0xe2faff);
      });
      labelMaterials.forEach((material, index) => {
        material.map?.dispose();
        const replacement = makeNumberSprite(index, isLight);
        if (replacement?.material.map) {
          material.map = replacement.material.map;
          material.needsUpdate = true;
          replacement.material.dispose();
        }
      });
      updateJourneyState();
    };

    runtimeRef.current = { focus: focusNode, applyTheme };

    const resize = () => {
      const { width, height } = wrapper.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };

    const updatePointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    };

    const handlePointerMove = (event: PointerEvent) => {
      updatePointer(event);
      raycaster.setFromCamera(pointer, camera);
      const intersection = raycaster.intersectObjects(nodeMeshes, false)[0];
      hoveredIndex = intersection ? Number(intersection.object.userData.nodeIndex) : -1;
      canvas.style.cursor = hoveredIndex >= 0 ? "pointer" : "grab";
    };

    const handlePointerDown = (event: PointerEvent) => {
      pointerDownX = event.clientX;
      pointerDownY = event.clientY;
      canvas.style.cursor = "grabbing";
    };

    const handlePointerUp = (event: PointerEvent) => {
      const travel = Math.hypot(event.clientX - pointerDownX, event.clientY - pointerDownY);
      canvas.style.cursor = hoveredIndex >= 0 ? "pointer" : "grab";
      if (travel > 6) {
        return;
      }
      updatePointer(event);
      raycaster.setFromCamera(pointer, camera);
      const intersection = raycaster.intersectObjects(nodeMeshes, false)[0];
      if (!intersection) {
        return;
      }
      const index = Number(intersection.object.userData.nodeIndex);
      setActiveIndex(index);
      focusNode(index);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
        return;
      }
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = THREE.MathUtils.clamp(currentIndex + direction, 0, nodePositions.length - 1);
      setActiveIndex(nextIndex);
      focusNode(nextIndex);
    };

    controls.addEventListener("start", () => {
      isFocusing = false;
    });

    const startedAt = Date.now();
    const targetScale = new THREE.Vector3();
    const render = () => {
      animationFrame = window.requestAnimationFrame(render);
      if (!isVisible) {
        return;
      }

      const elapsed = (Date.now() - startedAt) / 1000;
      if (isFocusing) {
        controls.target.lerp(desiredTarget, 0.09);
        camera.position.lerp(desiredCamera, 0.075);
        if (controls.target.distanceTo(desiredTarget) < 0.012 && camera.position.distanceTo(desiredCamera) < 0.02) {
          controls.target.copy(desiredTarget);
          camera.position.copy(desiredCamera);
          isFocusing = false;
        }
      }

      nodeGroups.forEach((group, index) => {
        const baseScale = Number(group.userData.baseScale ?? 1);
        const hoverBoost = index === hoveredIndex ? 0.1 : 0;
        targetScale.setScalar(baseScale + hoverBoost);
        group.scale.lerp(targetScale, 0.1);
        group.rotation.y += index === currentIndex ? 0.006 : 0.0015;
      });

      signals.forEach((signal) => {
        const progress = (elapsed * 0.12 + signal.userData.offset) % 1;
        signal.position.copy(signal.userData.curve.getPoint(progress));
      });

      particles.rotation.y = elapsed * 0.012;
      controls.update();
      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrapper);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    visibilityObserver.observe(wrapper);
    canvas.addEventListener("pointermove", handlePointerMove, { passive: true });
    canvas.addEventListener("pointerdown", handlePointerDown, { passive: true });
    canvas.addEventListener("pointerup", handlePointerUp, { passive: true });
    canvas.addEventListener("keydown", handleKeyDown);
    resize();
    focusNode(0);

    if (prefersReducedMotion) {
      controls.target.copy(desiredTarget);
      camera.position.copy(desiredCamera);
      controls.update();
      renderer.render(scene, camera);
    } else {
      render();
    }

    return () => {
      runtimeRef.current = null;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      controls.dispose();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("keydown", handleKeyDown);

      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points || object instanceof THREE.Sprite)) {
          return;
        }
        if ("geometry" in object && object.geometry) {
          object.geometry.dispose();
        }
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          if ("map" in material && material.map instanceof THREE.Texture) {
            material.map.dispose();
          }
          material.dispose();
        });
      });
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    runtimeRef.current?.applyTheme(theme);
  }, [theme]);

  const selectNode = (index: number) => {
    const nextIndex = Math.min(Math.max(index, 0), nodes.length - 1);
    setActiveIndex(nextIndex);
    runtimeRef.current?.focus(nextIndex);
  };

  const activeNode = nodes[activeIndex];
  const routeProgress = nodes.length > 1 ? (activeIndex / (nodes.length - 1)) * 100 : 0;

  return (
    <div className="topology-console">
      <div
        ref={wrapperRef}
        className="topology-stage relative min-h-[520px] overflow-hidden rounded-[1.75rem]"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full touch-none"
          aria-label="Interactive 3D visualization of a distributed software architecture"
          tabIndex={0}
        />

        <div className="pointer-events-none absolute inset-x-5 top-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="live-dot" />
            <span className="micro-label">{hint}</span>
          </div>
          <span className="topology-stage-counter">
            {String(activeIndex + 1).padStart(2, "0")} / {String(nodes.length).padStart(2, "0")}
          </span>
        </div>

        <button
          type="button"
          onClick={() => runtimeRef.current?.focus(activeIndex)}
          className="topology-recenter"
          aria-label={recenterLabel}
        >
          <LocateFixed size={13} aria-hidden="true" />
          <span>{recenterLabel}</span>
        </button>

        <div className="topology-route" aria-label={routeLabel}>
          <div className="topology-route-line" aria-hidden="true">
            <span style={{ width: `${routeProgress}%` }} />
          </div>
          {nodes.map((node, index) => (
            <button
              key={node.label}
              type="button"
              onClick={() => selectNode(index)}
              className={`topology-route-step ${activeIndex === index ? "is-active" : ""} ${
                index < activeIndex ? "is-complete" : ""
              }`}
              aria-label={`${String(index + 1).padStart(2, "0")} ${node.label}`}
              aria-pressed={activeIndex === index}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <small>{node.label}</small>
            </button>
          ))}
        </div>
      </div>

      <aside className="topology-inspector" aria-live="polite">
        <p className="micro-label">{selectedLabel}</p>
        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <span className="topology-node-index">{String(activeIndex + 1).padStart(2, "0")}</span>
            <h3 className="mt-3 text-3xl font-medium tracking-[-0.04em] text-[color:var(--ink-strong)]">
              {activeNode.label}
            </h3>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.17em] text-[color:var(--accent)]">
              {activeNode.kicker}
            </p>
          </div>
          <div className="topology-axis" aria-hidden="true">
            <span>x</span><span>y</span><span>z</span>
          </div>
        </div>
        <p className="mt-8 text-sm leading-relaxed text-[color:var(--ink-muted)]">{activeNode.summary}</p>
        <p className="micro-label mt-10">{practicesLabel}</p>
        <div className="mt-4 space-y-2">
          {activeNode.practices.map((practice, index) => (
            <div key={practice} className="topology-practice">
              <span>{String(index + 1).padStart(2, "0")}</span>
              {practice}
            </div>
          ))}
        </div>

        <div className="topology-navigation">
          <button
            type="button"
            onClick={() => selectNode(activeIndex - 1)}
            disabled={activeIndex === 0}
          >
            <ChevronLeft size={14} aria-hidden="true" />
            {previousLabel}
          </button>
          <button
            type="button"
            onClick={() => selectNode(activeIndex + 1)}
            disabled={activeIndex === nodes.length - 1}
          >
            {nextLabel}
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </aside>
    </div>
  );
}
