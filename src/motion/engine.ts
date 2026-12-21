import * as THREE from "three";
import anime from "animejs";

export interface MotionEngineOptions {
  host?: HTMLElement;
  particleCount?: number;
  maxPixelRatio?: number;
  fps?: number;
}

const ROOT_ID = "system32-motion-layer";

/**
 * Ambient visual layer. It is intentionally isolated from Discord's React tree:
 * the host plugin owns start/stop and this class owns only its canvas and listeners.
 */
export class System32MotionEngine {
  private readonly host: HTMLElement;
  private readonly options: Required<MotionEngineOptions>;
  private readonly reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  private readonly renderer: THREE.WebGLRenderer;
  private readonly points: THREE.Points;
  private readonly pointer = new THREE.Vector2(0, 0);
  private frame = 0;
  private lastFrame = 0;
  private resizeObserver?: ResizeObserver;
  private started = false;

  constructor(options: MotionEngineOptions = {}) {
    this.host = options.host ?? document.body;
    this.options = {
      host: this.host,
      particleCount: options.particleCount ?? 850,
      maxPixelRatio: options.maxPixelRatio ?? 1.6,
      fps: options.fps ?? 45
    };

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: "low-power"
    });
    this.renderer.domElement.id = ROOT_ID;
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    Object.assign(this.renderer.domElement.style, {
      position: "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      zIndex: "0",
      opacity: "0.72"
    });

    this.camera.position.z = 24;
    this.points = this.createParticleField();
    this.scene.add(this.points);
    this.configureRenderer();
  }

  start(): void {
    if (this.started) return;
    this.started = true;
    this.host.prepend(this.renderer.domElement);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.host);
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    window.addEventListener("visibilitychange", this.onVisibilityChange);
    this.resize();
    this.animateIntro();
    this.frame = requestAnimationFrame(this.render);
  }

  stop(): void {
    if (!this.started) return;
    this.started = false;
    cancelAnimationFrame(this.frame);
    this.resizeObserver?.disconnect();
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("visibilitychange", this.onVisibilityChange);
    anime.remove(this.renderer.domElement);
    this.scene.remove(this.points);
    this.points.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private configureRenderer(): void {
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.options.maxPixelRatio));
  }

  private createParticleField(): THREE.Points {
    const count = this.options.particleCount;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const red = new THREE.Color("#ef4357");
    const pale = new THREE.Color("#e8dce0");

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 42;
      positions[i3 + 1] = (Math.random() - 0.5) * 26;
      positions[i3 + 2] = (Math.random() - 0.5) * 18;
      const color = Math.random() > 0.82 ? pale : red;
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    return new THREE.Points(geometry, material);
  }

  private animateIntro(): void {
    if (this.reducedMotion.matches) return;
    anime({
      targets: this.renderer.domElement,
      opacity: [0, 0.72],
      duration: 1400,
      easing: "easeOutExpo"
    });
  }

  private onPointerMove = (event: PointerEvent): void => {
    this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  };

  private onVisibilityChange = (): void => {
    if (document.hidden) cancelAnimationFrame(this.frame);
    else if (this.started) {
      this.lastFrame = 0;
      this.frame = requestAnimationFrame(this.render);
    }
  };

  private resize(): void {
    const width = Math.max(1, this.host.clientWidth);
    const height = Math.max(1, this.host.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private render = (time: number): void => {
    if (!this.started || document.hidden) return;
    const interval = 1000 / (this.reducedMotion.matches ? 12 : this.options.fps);
    if (time - this.lastFrame >= interval) {
      this.lastFrame = time;
      if (!this.reducedMotion.matches) {
        this.points.rotation.y += 0.00045;
        this.points.rotation.x += 0.00012;
        this.camera.position.x += (this.pointer.x * 0.65 - this.camera.position.x) * 0.018;
        this.camera.position.y += (this.pointer.y * 0.4 - this.camera.position.y) * 0.018;
        this.camera.lookAt(0, 0, 0);
      }
      this.renderer.render(this.scene, this.camera);
    }
    this.frame = requestAnimationFrame(this.render);
  };
}
