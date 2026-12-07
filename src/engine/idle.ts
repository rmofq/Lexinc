import Break from "break_infinity.js";

export function idleIncome(
  dt: number,
  gridCount: number,
  gridLevels: number[],
  speedLevel: number,
  automationLevel: number,
  pageMultiplier: number,
  ratePerGrid: number,
  shardMultiplier = 1,
): number {
  const speed = 1 + speedLevel * 0.25;
  let income = 0;
  for (let i = 0; i < gridCount; i++) {
    income += ratePerGrid * (1 + 0.2 * (gridLevels[i] ?? 0)) * speed * dt;
  }
  if (automationLevel > 0) income *= 1 + automationLevel * 0.5;
  return income * pageMultiplier * shardMultiplier;
}

interface IdleActionsContext {
  points: { value: Break };
  lastTick: { value: number };
  nowMs: { value: number };
  idleIncome: (dt: number) => number;
}

export function createIdleActions(ctx: IdleActionsContext) {
  function idleTick(dt: number) {
    ctx.points.value = ctx.points.value.add(ctx.idleIncome(dt));
  }

  function tick() {
    const now = performance.now();
    const dt = (now - ctx.lastTick.value) / 1000;
    ctx.lastTick.value = now;
    ctx.nowMs.value = now;
    idleTick(dt);
  }

  function loop() {
    tick();
    requestAnimationFrame(loop);
  }

  return { idleTick, tick, loop };
}
