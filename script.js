// ============ EDITE AQUI ============
const CONFIG = {
  nome: "Fabiana Dimas",
  // WhatsApp com código do país + DDD + número, só números. Ex: 5521999998888
  whatsapp: "5521972767163",
  mensagem: "Olá! Vim pelo site e gostaria de mais informações 💛",
  instagram: "https://www.instagram.com/fabidimas.hair",
};
// ====================================

const waLink = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.mensagem)}`;

document.querySelectorAll("[data-wa]").forEach((el) => {
  const mensagem = el.dataset.waMsg || CONFIG.mensagem;
  el.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(mensagem)}`;
  el.target = "_blank";
  el.rel = "noopener";
});
document.querySelectorAll("[data-nome]").forEach((el) => (el.textContent = CONFIG.nome));
document.querySelectorAll("[data-insta]").forEach((el) => {
  el.href = CONFIG.instagram;
  el.textContent = "@" + CONFIG.instagram.split("/").filter(Boolean).pop();
});
document.getElementById("ano").textContent = new Date().getFullYear();

// Menu mobile
const menuBtn = document.querySelector(".menu-btn");
const nav = document.getElementById("nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));

// Balão do WhatsApp
const bubble = document.getElementById("waBubble");
document.getElementById("waClose").addEventListener("click", () => bubble.classList.add("hide"));
setTimeout(() => bubble.classList.add("hide"), 15000);

// Animação ao rolar
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); } }),
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// ============ Carrossel 3D de fotos ============
(function () {
  const stage = document.getElementById("carouselStage");
  if (!stage) return;
  const slides = [...stage.querySelectorAll(".carousel__slide")];
  const dotsBox = document.getElementById("carouselDots");
  const counter = document.getElementById("carouselCounter");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let timer = null;

  const dots = slides.map((_, i) => {
    const d = document.createElement("button");
    d.className = "carousel__dot";
    d.type = "button";
    d.setAttribute("aria-label", `Ir para a foto ${i + 1} de ${slides.length}`);
    d.addEventListener("click", () => { go(i); restart(); });
    dotsBox.appendChild(d);
    return d;
  });

  function render() {
    slides.forEach((slide, i) => {
      let offset = i - index;
      // caminho circular mais curto
      if (offset > slides.length / 2) offset -= slides.length;
      if (offset < -slides.length / 2) offset += slides.length;
      const abs = Math.abs(offset);
      const x = offset * 62;               // % da largura do slide
      const z = -abs * 190;
      const rot = offset === 0 ? 0 : (offset < 0 ? 42 : -42);
      const scale = abs === 0 ? 1 : Math.max(0.72, 1 - abs * 0.13);
      slide.style.transform =
        `translate(-50%,-50%) translateX(${x}%) translateZ(${z}px) rotateY(${rot}deg) scale(${scale})`;
      slide.style.zIndex = String(20 - abs);
      slide.style.opacity = abs > 2 ? "0" : String(1 - abs * 0.28);
      slide.style.filter = abs === 0 ? "none" : `brightness(${1 - abs * 0.14}) saturate(.92)`;
      slide.style.pointerEvents = abs > 2 ? "none" : "auto";
      slide.classList.toggle("is-active", abs === 0);
      slide.setAttribute("aria-hidden", abs === 0 ? "false" : "true");
    });
    dots.forEach((d, i) => {
      d.classList.toggle("is-active", i === index);
      if (i === index) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
    });
    counter.textContent = `Foto ${index + 1} de ${slides.length}`;
  }

  function go(i) {
    index = (i + slides.length) % slides.length;
    render();
  }
  const next = () => go(index + 1);
  const prev = () => go(index - 1);

  document.getElementById("carouselNext").addEventListener("click", () => { next(); restart(); });
  document.getElementById("carouselPrev").addEventListener("click", () => { prev(); restart(); });
  let lastSwipe = 0;
  slides.forEach((slide, i) => slide.addEventListener("click", () => {
    if (Date.now() - lastSwipe < 350) return; // clique gerado pelo arrastar
    if (i !== index) { go(i); restart(); }
  }));
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { next(); restart(); }
    if (e.key === "ArrowLeft") { prev(); restart(); }
  });

  // Swipe / arrastar
  let startX = null;
  stage.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    pause();
  });
  stage.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 42) { (dx < 0 ? next : prev)(); lastSwipe = Date.now(); }
    startX = null;
    restart();
  });
  stage.addEventListener("pointercancel", () => { startX = null; restart(); });
  stage.addEventListener("pointerleave", () => { startX = null; });

  // Automático, com pausa no hover/foco/aba oculta
  function play() {
    if (reduceMotion || timer) return;
    timer = setInterval(next, 3800);
  }
  function pause() { clearInterval(timer); timer = null; }
  function restart() { pause(); play(); }
  const carousel = document.getElementById("carrossel");
  carousel.addEventListener("mouseenter", pause);
  carousel.addEventListener("mouseleave", play);
  carousel.addEventListener("focusin", pause);
  carousel.addEventListener("focusout", play);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));

  // Só roda quando a galeria está na tela
  new IntersectionObserver(
    (entries) => entries.forEach((e) => (e.isIntersecting ? play() : pause())),
    { threshold: 0.25 }
  ).observe(carousel);

  render();
})();

// ============ Carrossel 3D de vídeos ============
(function () {
  const stage = document.getElementById("videoStage");
  if (!stage) return;
  const slides = [...stage.querySelectorAll(".carousel__slide--video")];
  const dotsBox = document.getElementById("videoDots");
  const counter = document.getElementById("videoCounter");
  let index = 0;

  const dots = slides.map((_, i) => {
    const d = document.createElement("button");
    d.className = "carousel__dot";
    d.type = "button";
    d.setAttribute("aria-label", `Ir para o vídeo ${i + 1} de ${slides.length}`);
    d.addEventListener("click", () => go(i));
    dotsBox.appendChild(d);
    return d;
  });

  function pauseAll(except) {
    slides.forEach((slide, i) => {
      if (i === except) return;
      const v = slide.querySelector("video");
      if (v && !v.paused) v.pause();
    });
  }

  function render() {
    slides.forEach((slide, i) => {
      let offset = i - index;
      if (offset > slides.length / 2) offset -= slides.length;
      if (offset < -slides.length / 2) offset += slides.length;
      const abs = Math.abs(offset);
      const x = offset * 72;
      const z = -abs * 210;
      const rot = offset === 0 ? 0 : (offset < 0 ? 40 : -40);
      const scale = abs === 0 ? 1 : Math.max(0.74, 1 - abs * 0.14);
      slide.style.transform =
        `translate(-50%,-50%) translateX(${x}%) translateZ(${z}px) rotateY(${rot}deg) scale(${scale})`;
      slide.style.zIndex = String(20 - abs);
      slide.style.opacity = abs > 1 ? "0" : String(1 - abs * 0.3);
      slide.style.filter = abs === 0 ? "none" : `brightness(${1 - abs * 0.16}) saturate(.92)`;
      slide.style.pointerEvents = abs > 1 ? "none" : "auto";
      slide.classList.toggle("is-active", abs === 0);
      slide.setAttribute("aria-hidden", abs === 0 ? "false" : "true");
      const playBtn = slide.querySelector(".video-play");
      if (playBtn) playBtn.tabIndex = abs === 0 ? 0 : -1;
    });
    dots.forEach((d, i) => {
      d.classList.toggle("is-active", i === index);
      if (i === index) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
    });
    counter.textContent = `Vídeo ${index + 1} de ${slides.length}`;
  }

  function go(i) {
    const nextIndex = (i + slides.length) % slides.length;
    if (nextIndex !== index) pauseAll(-1);
    index = nextIndex;
    render();
  }
  const next = () => go(index + 1);
  const prev = () => go(index - 1);

  document.getElementById("videoNext").addEventListener("click", next);
  document.getElementById("videoPrev").addEventListener("click", prev);
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  // Play ao clicar (só o vídeo central toca; controles nativos ao reproduzir)
  let lastSwipe = 0;
  slides.forEach((slide, i) => {
    const video = slide.querySelector("video");
    const playBtn = slide.querySelector(".video-play");
    playBtn.addEventListener("click", () => {
      if (Date.now() - lastSwipe < 350) return;
      if (i !== index) { go(i); return; }
      pauseAll(i);
      video.controls = true;
      video.play().catch(() => {});
    });
    video.addEventListener("play", () => { slide.classList.add("is-playing"); pauseAll(i); });
    video.addEventListener("pause", () => slide.classList.remove("is-playing"));
    video.addEventListener("ended", () => { slide.classList.remove("is-playing"); video.controls = false; });
    slide.addEventListener("click", (e) => {
      if (Date.now() - lastSwipe < 350) return;
      if (i !== index && !e.target.closest(".video-play")) go(i);
    });
  });

  // Swipe / arrastar (sem interferir nos controles do vídeo em reprodução)
  let startX = null;
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("video")) { startX = null; return; }
    startX = e.clientX;
  });
  stage.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 42) { (dx < 0 ? next : prev)(); lastSwipe = Date.now(); }
    startX = null;
  });
  stage.addEventListener("pointercancel", () => { startX = null; });
  stage.addEventListener("pointerleave", () => { startX = null; });

  // Pausa se a seção sair da tela ou a aba ficar oculta
  new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (!e.isIntersecting) pauseAll(-1); }),
    { threshold: 0.2 }
  ).observe(document.getElementById("carrosselVideos"));
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseAll(-1); });

  render();
})();

// ============ Tilt 3D (cards + hero), só com mouse ============
(function () {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduceMotion) return;

  document.querySelectorAll(".card, [data-tilt]").forEach((el) => {
    const max = el.hasAttribute("data-tilt") ? 7 : 9;
    let raf = null;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
      if (raf) return;
      raf = requestAnimationFrame(() => {
        el.style.transform =
          `rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateY(-4px)`;
        raf = null;
      });
    });
    el.addEventListener("pointerleave", () => {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      el.style.transform = "";
    });
  });
})();
