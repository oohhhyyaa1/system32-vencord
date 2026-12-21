import { System32MotionEngine, type MotionEngineOptions } from "../motion/engine";

let engine: System32MotionEngine | undefined;

/**
 * Called from the Vencord/Equicord plugin's start() lifecycle.
 * Keep the engine singleton so hot reloads cannot create stacked canvases.
 */
export function startSystem32Motion(options: MotionEngineOptions = {}): void {
  if (engine) return;
  engine = new System32MotionEngine(options);
  engine.start();
}

/** Called from the host plugin's stop() lifecycle and during hot reload. */
export function stopSystem32Motion(): void {
  engine?.stop();
  engine = undefined;
}
