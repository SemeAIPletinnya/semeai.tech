const root = document.documentElement;
const body = document.body;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(pointer: fine)");
let frame = 0;
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let seedFrameTimer = 0;

function startSeedPresence() {
  const sprite = document.querySelector(".seed-sprite");
  if (!sprite) return;
  if (seedFrameTimer) window.clearInterval(seedFrameTimer);
  seedFrameTimer = 0;
  let frameIndex = 0;
  const render = () => {
    sprite.style.setProperty("--seed-frame-x", `${(frameIndex / 7) * 100}%`);
    sprite.style.setProperty("--seed-frame-y", "0%");
  };
  render();
  if (reducedMotion.matches) return;
  seedFrameTimer = window.setInterval(() => {
    frameIndex = (frameIndex + 1) % 6;
    render();
  }, 260);
}

function writePosition() {
  frame = 0;
  currentX += (targetX - currentX) * 0.08;
  currentY += (targetY - currentY) * 0.08;
  root.style.setProperty("--world-x", currentX.toFixed(3));
  root.style.setProperty("--world-y", currentY.toFixed(3));
  if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) frame = requestAnimationFrame(writePosition);
}

function schedulePosition() {
  if (!frame) frame = requestAnimationFrame(writePosition);
}

function onPointerMove(event) {
  if (reducedMotion.matches || !finePointer.matches) return;
  targetX = Math.max(-1, Math.min(1, (event.clientX / innerWidth - 0.5) * 2));
  targetY = Math.max(-1, Math.min(1, (event.clientY / innerHeight - 0.5) * 2));
  schedulePosition();
}

function onScroll() {
  if (reducedMotion.matches) return;
  const range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  root.style.setProperty("--world-scroll", Math.min(1, scrollY / range).toFixed(4));
}

function syncResolvedState() {
  const privateWorkspace = document.getElementById("workspace-private");
  const accountState = body.dataset.identityState || "";
  const resolved = (privateWorkspace && !privateWorkspace.hidden) || ["signed-out", "signed-in", "error", "unconfigured"].includes(accountState);
  body.classList.toggle("private-world-resolved", Boolean(resolved));
}

const stateObserver = new MutationObserver(syncResolvedState);
stateObserver.observe(body, { attributes: true, attributeFilter: ["data-identity-state"] });
const workspace = document.getElementById("workspace-private");
if (workspace) stateObserver.observe(workspace, { attributes: true, attributeFilter: ["hidden"] });

document.addEventListener("pointermove", onPointerMove, { passive: true });
document.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("load", () => {
  body.classList.add("private-world-loaded");
  syncResolvedState();
  onScroll();
  startSeedPresence();
}, { once: true });

reducedMotion.addEventListener?.("change", () => {
  if (reducedMotion.matches) {
    if (seedFrameTimer) window.clearInterval(seedFrameTimer);
    seedFrameTimer = 0;
    targetX = 0;
    targetY = 0;
    currentX = 0;
    currentY = 0;
    root.style.setProperty("--world-x", "0");
    root.style.setProperty("--world-y", "0");
    root.style.setProperty("--world-scroll", "0");
  } else startSeedPresence();
});

window.addEventListener("pagehide", () => {
  if (frame) cancelAnimationFrame(frame);
  if (seedFrameTimer) window.clearInterval(seedFrameTimer);
  stateObserver.disconnect();
}, { once: true });
