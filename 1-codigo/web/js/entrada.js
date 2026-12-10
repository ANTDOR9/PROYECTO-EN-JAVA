// Entrada: muro 3D de portadas que sube despacio detrás del logo (three.js).
// Basado en el código propio de la pantalla de carga: en vez de pedir las portadas a una API
// externa, usa las 146 portadas que trae StreamFlix, así funciona sin internet y sin claves.
(() => {
  const TOTAL_PORTADAS = 146;
  const parametros = new URLSearchParams(location.search);
  const sinAnimacion = parametros.get("disableAnimate") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let destino = "ingresar.html";

  const barra = document.querySelector("#barra i");
  const estado = document.getElementById("estado");
  const botonEntrar = document.getElementById("entrar");

  api("/cuenta/sesion").then(r => {
    if (r.conectado) destino = r.perfilId ? "inicio.html" : "perfiles.html";
  }).catch(e => mostrarError(e));

  function irse() {
    document.body.style.transition = "opacity .4s";
    document.body.style.opacity = "0";
    setTimeout(() => { location.href = destino; }, 400);
  }
  botonEntrar.addEventListener("click", irse);
  addEventListener("keydown", e => { if (e.key === "Enter" && !botonEntrar.hidden) irse(); });

  function listo() {
    barra.style.width = "100%";
    estado.textContent = "Todo listo";
    botonEntrar.hidden = false;
    botonEntrar.focus({ preventScroll: true });
  }

  // Sin WebGL (PC muy antigua) la entrada sigue funcionando, solo sin el muro 3D.
  if (!window.THREE || !document.createElement("canvas").getContext("webgl")) { listo(); return; }

  // ===== Escena (misma idea que el código original: rejilla de portadas en perspectiva) =====
  const tamano = { h: 40, w: 27, separacion: 2, columnas: 11, filas: 10 };
  const filasDePortadas = [];
  const escena = new THREE.Scene();
  const render = new THREE.WebGLRenderer({ antialias: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  render.setClearColor(0x000000);

  const forma = new THREE.Shape();
  rectanguloRedondeado(forma, 0, 0, tamano.w, tamano.h, 3);
  const geometria = new THREE.ShapeGeometry(forma);

  const yInicial = -tamano.h - tamano.separacion;
  const grupo = new THREE.Group();
  grupo.position.y = yInicial;
  grupo.position.x = -((tamano.w * tamano.columnas) + (tamano.separacion * (tamano.columnas - 1))) / 2;
  escena.add(grupo);

  const camara = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.01, 1000);
  camara.rotation.x = 0.6;
  camara.position.z = 100;
  camara.position.y = tamano.h * 1.5;

  const luz = new THREE.PointLight(0xffffff, 2500, 500);
  luz.position.set(0, tamano.h * 1.5, 50);
  escena.add(luz);
  // Un toque ámbar muy suave desde abajo, para que combine con el estilo de la app.
  const luzAmbar = new THREE.PointLight(0xf5a524, 900, 400);
  luzAmbar.position.set(0, -20, 60);
  escena.add(luzAmbar);

  document.getElementById("posters").prepend(render.domElement);
  ajustarTamano();
  addEventListener("resize", ajustarTamano);

  let yGrupo = yInicial, moviendoConRueda = false, esperaRueda, cuadro = 1;
  addEventListener("wheel", e => {
    clearTimeout(esperaRueda);
    moviendoConRueda = true;
    deslizar(Math.min(Math.abs(e.deltaY) / 20, 6));
    esperaRueda = setTimeout(() => { moviendoConRueda = false; }, 50);
  }, { passive: true });

  pintarPortadas();
  animar();

  function ajustarTamano() {
    render.setSize(innerWidth, innerHeight);
    camara.aspect = innerWidth / innerHeight;
    // En celular (pantalla vertical) se aleja la cámara para que entren más columnas.
    camara.position.z = innerWidth < innerHeight ? 170 : 100;
    camara.updateProjectionMatrix();
  }

  // Se dibuja uno de cada 3 cuadros, igual que el original, para gastar menos batería.
  function animar() {
    if (cuadro % 3 === 0) {
      if (!moviendoConRueda && !sinAnimacion) deslizar(0.3);
      cuadro = 1;
      grupo.position.y = yGrupo;
      render.render(escena, camara);
    } else {
      cuadro++;
    }
    requestAnimationFrame(animar);
  }

  function deslizar(paso = 0.1) {
    if (grupo.position.y >= 0) {
      reciclarFilas();
      yGrupo = yInicial;
    } else {
      yGrupo += paso;
    }
  }

  // La fila que sale por arriba vuelve abajo: el muro parece infinito con solo 10 filas.
  function reciclarFilas() {
    const ultimaY = (tamano.h * filasDePortadas.length) + (tamano.separacion * (filasDePortadas.length - 1));
    for (const fila of filasDePortadas) {
      if (fila.position.y >= ultimaY) fila.position.y = -yInicial;
      else fila.position.y += -yInicial;
    }
  }

  function pintarPortadas() {
    const numeros = mezclar(Array.from({ length: TOTAL_PORTADAS }, (_, i) => i + 1))
      .slice(0, tamano.columnas * tamano.filas);
    const manager = new THREE.LoadingManager();
    manager.onProgress = (_, cargadas, total) => {
      const pct = Math.round(cargadas / total * 100);
      barra.style.width = pct + "%";
      estado.textContent = `Cargando portadas… ${pct}%`;
    };
    manager.onLoad = () => setTimeout(listo, 600);
    manager.onError = () => {}; // si falta una portada, el muro sigue con las demás
    const cargador = new THREE.TextureLoader(manager);

    let x = 0, y = 0, fila;
    numeros.forEach((n, i) => {
      if (i % tamano.columnas === 0) {
        y += tamano.h + tamano.separacion;
        x = 0;
        fila = new THREE.Group();
        fila.position.y = y;
        grupo.add(fila);
        filasDePortadas.push(fila);
      } else {
        x += tamano.w + tamano.separacion;
      }
      const textura = cargador.load(`portadas/chicas/${n}.jpg`);
      textura.colorSpace = THREE.SRGBColorSpace;
      textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
      textura.repeat.set(1 / tamano.w, 1 / tamano.h);
      const portada = new THREE.Mesh(geometria, new THREE.MeshStandardMaterial({ color: 0xffffff, map: textura }));
      portada.position.x = x;
      fila.add(portada);
    });
  }

  function mezclar(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  function rectanguloRedondeado(ctx, x, y, ancho, alto, radio) {
    ctx.moveTo(x, y + radio);
    ctx.lineTo(x, y + alto - radio);
    ctx.quadraticCurveTo(x, y + alto, x + radio, y + alto);
    ctx.lineTo(x + ancho - radio, y + alto);
    ctx.quadraticCurveTo(x + ancho, y + alto, x + ancho, y + alto - radio);
    ctx.lineTo(x + ancho, y + radio);
    ctx.quadraticCurveTo(x + ancho, y, x + ancho - radio, y);
    ctx.lineTo(x + radio, y);
    ctx.quadraticCurveTo(x, y, x, y + radio);
  }
})();
