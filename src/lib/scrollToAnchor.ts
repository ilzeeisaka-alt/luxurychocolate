/** Mount every deferred homepage section so the target's position is final, then scroll (and correct once more after images settle). */
export function scrollToAnchor(id: string) {
  window.dispatchEvent(new Event("deferred:mount-all"));
  const go = () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  requestAnimationFrame(() => requestAnimationFrame(go));
  setTimeout(go, 900);
}
