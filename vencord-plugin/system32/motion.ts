import * as THREE from "three";

let cleanup: (() => void) | undefined;

/** A lightweight, transparent WebGL layer for the dashboard. */
export function startMotion(host: HTMLElement) {
    stopMotion();
    if (host.classList.contains("reze-no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let renderer: THREE.WebGLRenderer;
    try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
    } catch {
        return; // CSS artwork remains available when WebGL is unavailable.
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, .1, 100);
    camera.position.z = 22;
    const count = host.dataset.motion === "low" ? 60 : 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - .5) * 44;
        positions[i * 3 + 1] = (Math.random() - .5) * 27;
        positions[i * 3 + 2] = (Math.random() - .5) * 12;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0xff3957, size: .065, transparent: true, opacity: .65, depthWrite: false, blending: THREE.AdditiveBlending });
    const points = new THREE.Points(geometry, material);
    scene.add(points);
    const canvas = renderer.domElement;
    canvas.className = "reze-webgl";
    canvas.setAttribute("aria-hidden", "true");
    host.prepend(canvas);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, pointerX = 0, pointerY = 0;
    let active = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0, 0);
    const resize = () => {
        const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        renderer.render(scene, camera);
    };
    const move = (event: PointerEvent) => {
        pointerX = (event.clientX / Math.max(1, window.innerWidth) - .5) * .8;
        pointerY = -(event.clientY / Math.max(1, window.innerHeight) - .5) * .5;
    };
    const render = (time: number) => {
        if (!active || document.hidden) return;
        if (time - last >= 33) {
            last = time;
            if (!reduced.matches) {
                points.rotation.y += .0007;
                points.rotation.x += .00015;
                camera.position.x += (pointerX - camera.position.x) * .04;
                camera.position.y += (pointerY - camera.position.y) * .04;
            }
            renderer.render(scene, camera);
        }
        if (!reduced.matches) frame = requestAnimationFrame(render);
    };
    const resume = () => {
        cancelAnimationFrame(frame);
        last = 0;
        if (!document.hidden && active) frame = requestAnimationFrame(render);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", resume);
    reduced.addEventListener("change", resume);
    resize();
    resume();
    cleanup = () => {
        active = false;
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener("pointermove", move);
        document.removeEventListener("visibilitychange", resume);
        reduced.removeEventListener("change", resume);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        canvas.remove();
    };
}

export function stopMotion() {
    cleanup?.();
    cleanup = undefined;
}
