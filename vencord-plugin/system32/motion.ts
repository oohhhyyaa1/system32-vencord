type Particle = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    alpha: number;
};

let canvas: HTMLCanvasElement | undefined;
let context: CanvasRenderingContext2D | null = null;
let particles: Particle[] = [];
let frame = 0;
let resizeObserver: ResizeObserver | undefined;
let reducedMotion: MediaQueryList | undefined;
let pointerX = 0;
let pointerY = 0;
let width = 0;
let height = 0;
let running = false;

const PARTICLE_COUNT = 72;
const MAX_DPR = 1.5;

function resize() {
    if (!canvas || !context) return;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function createParticles() {
    particles = Array.from({ length: PARTICLE_COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        radius: Math.random() * 1.4 + 0.45,
        alpha: Math.random() * 0.45 + 0.12
    }));
}

function draw() {
    if (!running || document.hidden || !canvas || !context) return;

    context.clearRect(0, 0, width, height);
    const motionScale = reducedMotion?.matches ? 0 : 1;

    for (const particle of particles) {
        particle.x += particle.vx * motionScale;
        particle.y += particle.vy * motionScale;

        if (particle.x < -10) particle.x = width + 10;
        if (particle.x > width + 10) particle.x = -10;
        if (particle.y < -10) particle.y = height + 10;
        if (particle.y > height + 10) particle.y = -10;

        const px = particle.x + pointerX * 7;
        const py = particle.y + pointerY * 7;

        context.beginPath();
        context.arc(px, py, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255, 75, 103, ${particle.alpha})`;
        context.fill();
    }

    for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
            const b = particles[j];
            const dx = (a.x + pointerX * 7) - (b.x + pointerX * 7);
            const dy = (a.y + pointerY * 7) - (b.y + pointerY * 7);
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 118) {
                context.beginPath();
                context.moveTo(a.x + pointerX * 7, a.y + pointerY * 7);
                context.lineTo(b.x + pointerX * 7, b.y + pointerY * 7);
                context.strokeStyle = `rgba(239, 57, 86, ${(1 - distance / 118) * 0.12})`;
                context.lineWidth = 0.7;
                context.stroke();
            }
        }
    }

    if (!reducedMotion?.matches) frame = requestAnimationFrame(draw);
}

function onReducedMotionChange() {
    if (reducedMotion?.matches) {
        cancelAnimationFrame(frame);
        draw();
    } else if (running && !document.hidden) {
        frame = requestAnimationFrame(draw);
    }
}

function onPointerMove(event: PointerEvent) {
    pointerX = (event.clientX / Math.max(1, width) - 0.5) * 2;
    pointerY = (event.clientY / Math.max(1, height) - 0.5) * 2;
}

function onVisibilityChange() {
    if (document.hidden) {
        cancelAnimationFrame(frame);
    } else if (running) {
        frame = requestAnimationFrame(draw);
    }
}

export function startMotion() {
    if (running || !document.body) return;
    running = true;

    const host = document.querySelector("#app-mount") ?? document.body;
    canvas = document.createElement("canvas");
    canvas.id = "system32-motion-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:0;opacity:.8;";
    host.prepend(canvas);
    context = canvas.getContext("2d", { alpha: true });

    if (!context) {
        canvas.remove();
        canvas = undefined;
        running = false;
        return;
    }

    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    resize();
    createParticles();
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.addEventListener("change", onReducedMotionChange);
    frame = requestAnimationFrame(draw);
}

export function stopMotion() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(frame);
    resizeObserver?.disconnect();
    resizeObserver = undefined;
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    reducedMotion?.removeEventListener("change", onReducedMotionChange);
    canvas?.remove();
    canvas = undefined;
    context = null;
    particles = [];
    reducedMotion = undefined;
}
