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
  activeTime: { value: number };
  idleTime: { value: number };
  lastActiveTick: { value: number };
  isActive: { value: boolean };
  maxPoints: { value: Break };
  maxShards: { value: number };
  shards: { value: number };
}

export function createIdleActions(ctx: IdleActionsContext) {
  function idleTick(dt: number) {
    ctx.points.value = ctx.points.value.add(ctx.idleIncome(dt));
    if (ctx.points.value.gt(ctx.maxPoints.value)) {
      ctx.maxPoints.value = ctx.points.value;
    }
    if (ctx.shards.value > ctx.maxShards.value) {
      ctx.maxShards.value = ctx.shards.value;
    }
  }

  function tick() {
    const now = performance.now();
    const dt = (now - ctx.lastTick.value) / 1000;
    ctx.lastTick.value = now;
    ctx.nowMs.value = now;

    if (ctx.isActive.value) {
      ctx.activeTime.value += dt;
    } else {
      ctx.idleTime.value += dt;
    }
    ctx.lastActiveTick.value = now;

    idleTick(dt);
  }

  function loop() {
    tick();
    requestAnimationFrame(loop);
  }

  return { idleTick, tick, loop };
}