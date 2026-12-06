// La mesa de la portada cuenta el trámite una vez, cuando ya hay fuentes y está a la vista
const mesa = document.querySelector(".mesa");
if (mesa) {
  const verMesa = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    document.fonts.ready.then(() => mesa.classList.add("juega"));
    verMesa.disconnect();
  }, { threshold: 0.3 });
  verMesa.observe(mesa);
}

// El hilo de la frase se ata una vez, cuando entra en pantalla
const nudo = document.querySelector(".nudo");
if (nudo) {
  const verNudo = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    nudo.classList.add("atado");
    verNudo.disconnect();
  }, { threshold: 0.6 });
  verNudo.observe(nudo);
}

// La reserva fija se esconde en la portada y en el contacto, donde ya hay botón
const fija = document.querySelector(".reserva-fija");
const zonas = [...document.querySelectorAll(".portada, #contacto, .pie")];
if (fija && zonas.length) {
  const visibles = new Set();
  const verZonas = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target)));
    fija.classList.toggle("oculta", visibles.size > 0);
  });
  zonas.forEach((z) => verZonas.observe(z));
}

// Los papeles de cada sección se posan sobre la mesa al aparecer
const posar = new IntersectionObserver((es) => {
  es.filter((e) => e.isIntersecting).forEach((e) => { e.target.classList.add("posado"); posar.unobserve(e.target); });
}, { rootMargin: "0px 0px -12% 0px" });
document.querySelectorAll("main section:not(.portada) .papel, .pasos li").forEach((el, i) => {
  el.classList.add("por-posar");
  el.style.setProperty("--orden", el.closest(".pasos") ? [...el.parentNode.children].indexOf(el) : 0);
  posar.observe(el);
});

// La mesa responde al ratón con un poco de profundidad (solo con ratón y sin movimiento reducido)
const portada = document.querySelector(".portada");
if (mesa && portada && matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches) {
  let pendiente = 0;
  portada.addEventListener("pointermove", (e) => {
    if (pendiente) return;
    pendiente = requestAnimationFrame(() => {
      const r = portada.getBoundingClientRect();
      mesa.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      mesa.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      pendiente = 0;
    });
  });
  portada.addEventListener("pointerleave", () => { mesa.style.setProperty("--px", 0); mesa.style.setProperty("--py", 0); });
}

// Barra: se compacta al bajar y marca la sección en la que estás
const barra = document.querySelector(".barra");
if (barra) {
  const marcarBarra = () => barra.classList.toggle("bajada", scrollY > 24);
  addEventListener("scroll", marcarBarra, { passive: true }); marcarBarra();
  const enlaces = [...barra.querySelectorAll("nav a")];
  const verSeccion = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) enlaces.forEach((a) => a.classList.toggle("actual", a.hash === "#" + e.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  enlaces.forEach((a) => { const s = document.querySelector(a.hash); if (s) verSeccion.observe(s); });
  const portadaBarra = document.querySelector(".portada");
  if (portadaBarra) new IntersectionObserver(([e]) => { if (e.isIntersecting) enlaces.forEach((a) => a.classList.remove("actual")); }, { rootMargin: "-40% 0px -55% 0px" }).observe(portadaBarra);
}

// Menú del móvil: se abre y se cierra con el botón, y se cierra al elegir una sección
const menuBoton = document.querySelector(".menu-boton");
const menu = document.getElementById("menu");
if (menuBoton && menu) {
  const abrir = (si) => { menuBoton.setAttribute("aria-expanded", si); document.querySelector(".barra")?.classList.toggle("menu-abierto", si); };
  menuBoton.addEventListener("click", () => abrir(menuBoton.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") abrir(false); });
}
