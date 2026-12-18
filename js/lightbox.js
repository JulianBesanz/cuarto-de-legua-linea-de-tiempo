/* Visor de fotos a pantalla completa. Uso: openLightbox([{src, cap}], índice) */
(function(){
  const css = `
.lb{position:fixed;inset:0;z-index:100;background:rgba(10,16,12,.94);display:grid;grid-template-rows:1fr auto;opacity:0;pointer-events:none;transition:opacity .25s}
.lb.open{opacity:1;pointer-events:auto}
.lb-stage{position:relative;display:grid;place-items:center;padding:56px 70px 10px;min-height:0;overflow:hidden;touch-action:pan-y pinch-zoom}
.lb-stage img{max-width:calc(100vw - 140px);max-height:calc(100svh - 130px);width:auto;height:auto;object-fit:contain;border-radius:2px;box-shadow:0 20px 60px rgba(0,0,0,.5);transition:transform .25s;cursor:zoom-in;user-select:none}
.lb-stage img.zoom{transform:scale(1.8);cursor:zoom-out}
.lb-bar{display:flex;align-items:center;justify-content:center;gap:16px;padding:12px 20px max(16px,env(safe-area-inset-bottom));color:#e6ece4;font:400 14px/1.4 "Barlow",system-ui,sans-serif;text-align:center}
.lb-bar .n{font:600 15px "Barlow Condensed",sans-serif;color:#9bb38c;white-space:nowrap}
.lb button{border:0;cursor:pointer;color:#17271d;background:#f4f6f1;border-radius:4px;font:700 20px/1 "Barlow Condensed",sans-serif}
.lb .x{position:absolute;right:16px;top:14px;width:42px;height:42px;font-size:26px;z-index:2}
.lb .pv,.lb .nx{position:absolute;top:50%;width:46px;height:56px;margin-top:-28px;z-index:2}
.lb .pv{left:14px}.lb .nx{right:14px}
.lb button:focus-visible{outline:3px solid #9bb38c;outline-offset:3px}
@media (max-width:700px){.lb-stage{padding:56px 8px 8px}.lb-stage img{max-width:calc(100vw - 16px);max-height:calc(100svh - 190px)}.lb .pv,.lb .nx{top:auto;bottom:-52px;margin:0;width:40px;height:40px}}
.zoom-btn{position:absolute;z-index:4;display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border:0;border-radius:4px;cursor:pointer;
  background:rgba(255,255,255,.94);color:#17271d;font:600 14px/1 "Barlow Condensed",sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.25)}
.zoom-btn svg{width:14px;height:14px}
.zoom-btn:hover{background:#fff}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const lb = document.createElement("div"); lb.className = "lb"; lb.setAttribute("role","dialog"); lb.setAttribute("aria-modal","true"); lb.setAttribute("aria-label","Foto ampliada");
  lb.innerHTML = `<div class="lb-stage"><button class="x" aria-label="Cerrar foto">×</button><button class="pv" aria-label="Foto anterior">‹</button><img alt=""><button class="nx" aria-label="Foto siguiente">›</button></div>
    <div class="lb-bar"><span class="cap"></span><span class="n"></span></div>`;
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(lb));
  if (document.body) document.body.appendChild(lb);
  const img = lb.querySelector("img"), cap = lb.querySelector(".cap"), num = lb.querySelector(".n"), pv = lb.querySelector(".pv"), nx = lb.querySelector(".nx");
  let items = [], k = 0, back = null;

  function show(){
    const it = items[k]; img.classList.remove("zoom"); img.src = it.src; img.alt = it.cap || "Foto";
    cap.textContent = it.cap || ""; num.textContent = items.length > 1 ? `${k+1} de ${items.length}` : "";
    pv.hidden = nx.hidden = items.length < 2;
  }
  window.openLightbox = (list, i) => { items = list; k = i || 0; back = document.activeElement; show(); lb.classList.add("open"); lb.querySelector(".x").focus(); };
  window.lightboxOpen = () => lb.classList.contains("open");
  const close = () => { lb.classList.remove("open"); if (back) back.focus({ preventScroll: true }); };
  const step = d => { k = (k + d + items.length) % items.length; show(); };

  lb.addEventListener("click", e => {
    if (e.target.closest(".x")) close();
    else if (e.target.closest(".pv")) step(-1);
    else if (e.target.closest(".nx")) step(1);
    else if (e.target === img) img.classList.toggle("zoom");
    else if (e.target.classList.contains("lb-stage")) close();
  });
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (e.key === "Escape") close(); else if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1);
  }, true);
  let sx = null;
  lb.addEventListener("touchstart", e => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  lb.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50 && !img.classList.contains("zoom")) step(dx < 0 ? 1 : -1); });

  window.ZOOM_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
})();
