// Carrusel 3D con inclinación: las tarjetas laterales giran en perspectiva y la del centro
// se inclina siguiendo el mouse o el dedo. Es el código propio del carrusel (React + TypeScript)
// pasado a JavaScript puro, porque StreamFlix no usa compilador y tiene que andar sin internet.
const Carrusel3D = (() => {
  // En el celular, al tocar llegan también eventos de mouse "imitados"; se ignoran por este tiempo.
  const VENTANA_MOUSE_IMITADO_MS = 800;
  // Igual a la transición de 0.5 s de la hoja de estilos.
  const TRANSICION_MS = 500;
  const limitar01 = n => Math.min(1, Math.max(0, n));

  // Sigue el puntero o el dedo y marca la tarjeta con data-tilting mientras está encima.
  // El CSS inclina con ese atributo y no con :hover, que en el celular llega recién al soltar.
  function activarInclinacion(el) {
    let rect, cuadro = 0, pendiente, ultimoToque = -Infinity;
    const esMouseImitado = () => performance.now() - ultimoToque < VENTANA_MOUSE_IMITADO_MS;

    // una sola escritura de estilo por cuadro, aunque lleguen muchos movimientos
    const aplicar = () => {
      cuadro = 0;
      if (!pendiente || !rect) return;
      el.style.setProperty("--px", limitar01((pendiente.clientX - rect.left) / rect.width).toFixed(3));
      el.style.setProperty("--py", limitar01((pendiente.clientY - rect.top) / rect.height).toFixed(3));
    };
    const seguir = punto => { pendiente = punto; if (!cuadro) cuadro = requestAnimationFrame(aplicar); };
    const empezar = () => { rect = el.getBoundingClientRect(); el.setAttribute("data-tilting", ""); };
    const terminar = () => {
      cancelAnimationFrame(cuadro);
      cuadro = 0; pendiente = undefined; rect = undefined;
      el.removeAttribute("data-tilting");
      el.style.setProperty("--px", "0.5");
      el.style.setProperty("--py", "0.5");
    };

    el.addEventListener("mouseenter", () => { if (!esMouseImitado()) empezar(); });
    el.addEventListener("mousemove", e => { if (esMouseImitado()) return; if (!rect) empezar(); seguir(e); });
    el.addEventListener("mouseleave", () => { if (!esMouseImitado()) terminar(); });
    el.addEventListener("touchstart", e => { ultimoToque = performance.now(); empezar(); seguir(e.touches[0]); }, { passive: true });
    // no pasivo: solo la tarjeta del centro se inclina, así que solo ella evita que la página se mueva
    el.addEventListener("touchmove", e => {
      ultimoToque = performance.now();
      if (e.cancelable && el.closest(".slide")?.hasAttribute("data-active")) e.preventDefault();
      seguir(e.touches[0]);
    }, { passive: false });
    const fin = () => { ultimoToque = performance.now(); terminar(); };
    el.addEventListener("touchend", fin);
    el.addEventListener("touchcancel", fin);
  }

  /**
   * Crea el carrusel dentro de `contenedor`.
   * slides: [{ imagen, titulo, subtitulo, descripcion, enlace }]
   * opciones.fondoPagina: muestra la portada activa difuminada de fondo.
   * opciones.alCambiar(indice): avisa qué tarjeta quedó en el centro.
   */
  function crear(contenedor, slides, { fondoPagina = false, alCambiar = () => {} } = {}) {
    let indice = 0;
    const total = slides.length;
    const copias = [...slides, ...slides, ...slides];

    contenedor.innerHTML = `
      <section class="slidesWrapper" aria-roledescription="carrusel" aria-label="Recomendados para ti">
        <div class="slides">
          <button type="button" class="prevSlideBtn" aria-label="Anterior">‹</button>
          ${copias.map(s => `
            <div class="slide">
              ${fondoPagina ? `<div class="slideBackground" style="background-image:url('${s.imagen}')"></div>` : ""}
              <a class="slideContent" href="${s.enlace || "#"}" style="background-image:url('${s.imagen}')" tabindex="-1">
                <div class="slideContentInner">
                  ${s.titulo ? `<h2 class="slideTitle" dir="auto">${escapar(s.titulo)}</h2>` : ""}
                  ${s.subtitulo ? `<h3 class="slideSubtitle" dir="auto">${escapar(s.subtitulo)}</h3>` : ""}
                  ${s.descripcion ? `<p class="slideDescription" dir="auto">${escapar(s.descripcion)}</p>` : ""}
                </div>
              </a>
            </div>`).join("")}
          <button type="button" class="nextSlideBtn" aria-label="Siguiente">›</button>
        </div>
      </section>`;

    const tarjetas = [...contenedor.querySelectorAll(".slide")];
    tarjetas.forEach(t => activarInclinacion(t.querySelector(".slideContent")));

    function pintar() {
      tarjetas.forEach((t, i) => {
        // desplazamiento positivo = a la derecha; "siguiente" trae la de la derecha al centro
        const desplazamiento = i - (total + indice);
        const activa = desplazamiento === 0;
        t.style.setProperty("--offset", desplazamiento);
        t.style.setProperty("--dir", activa ? 0 : desplazamiento > 0 ? 1 : -1);
        t.toggleAttribute("data-active", activa);
        if (activa) t.removeAttribute("aria-hidden"); else t.setAttribute("aria-hidden", "true");
        t.querySelector(".slideContent").tabIndex = activa ? 0 : -1;
      });
      alCambiar(indice);
    }

    function ir(paso) {
      indice = typeof paso === "function" ? paso(indice) : paso;
      pintar();
    }

    // Un clic con el mouse suelta el foco del botón; con teclado (detail = 0) el foco se queda.
    const soltarFoco = e => { if (e.detail > 0) e.currentTarget.blur(); };
    contenedor.querySelector(".prevSlideBtn").addEventListener("click", e => { soltarFoco(e); ir(p => (p === 0 ? total - 1 : p - 1)); });
    contenedor.querySelector(".nextSlideBtn").addEventListener("click", e => { soltarFoco(e); ir(p => (p + 1) % total); });

    // Tocar una tarjeta lateral la trae al centro en vez de abrirla.
    tarjetas.forEach((t, i) => t.querySelector(".slideContent").addEventListener("click", e => {
      if (t.hasAttribute("data-active")) return;
      e.preventDefault();
      ir(((i % total) + total) % total);
    }));

    // ← / → recorren, Inicio / Fin saltan a la primera / última.
    let ultimoPaso = 0;
    addEventListener("keydown", e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      const acciones = {
        ArrowLeft: p => (p === 0 ? total - 1 : p - 1),
        ArrowRight: p => (p + 1) % total,
        Home: () => 0,
        End: () => total - 1,
      };
      const accion = acciones[e.key];
      if (!accion || !tarjetas[0].isConnected) return;
      e.preventDefault();
      // una tecla mantenida se repite ~30 veces por segundo; un paso por animación
      const ahora = performance.now();
      if (e.repeat && ahora - ultimoPaso < TRANSICION_MS) return;
      ultimoPaso = ahora;
      ir(accion);
    });

    pintar();
    return { ir };
  }

  return { crear };
})();
