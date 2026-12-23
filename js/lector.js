// Lector de páginas: una por vez (con sentido de lectura por obra) o en tira vertical.

(async function () {
  const { PAPELES, esc } = window.Revista;
  const $ = id => document.getElementById(id);

  let R;
  try {
    R = await window.Revista.cargar();
  } catch (e) {
    window.Revista.avisarFalla($("hoja"));
    $("modo").hidden = true;
    $("pie").hidden = true;
    return;
  }

  const idObra = new URLSearchParams(location.search).get("obra");
  // "muestra" es la historia de relleno que enseña cómo se lee; no figura entre las obras del número.
  const esMuestra = Boolean(R.muestra) && idObra === R.muestra.id;
  const indiceObra = R.obras.findIndex(o => o.id === idObra);
  const obra = esMuestra ? R.muestra : R.obras[indiceObra];

  if (!obra) {
    document.title = R.nombre;
    $("titulo").textContent = "";
    $("modo").hidden = true;
    $("pie").hidden = true;
    $("hoja").innerHTML = `<div class="lector-final"><h1>No encontramos esa historia</h1><p>Puede que el enlace esté mal escrito o que la obra ya no esté en este número.</p><a class="boton boton-rojo" href="index.html#sumario">Ir al sumario</a></div>`;
    return;
  }

  const rtl = obra.sentido === "rtl";
  const total = obra.paginas.length;
  const siguienteObra = R.obras[indiceObra + 1];
  let actual = 0; // de 0 a total; "total" es la pantalla de cierre
  let modo = "paginas";
  try {
    modo = localStorage.getItem("revista-modo-lectura") || "paginas";
  } catch (e) {}

  document.title = `${obra.titulo} | ${R.nombre}`;
  document.body.style.setProperty("--papel", PAPELES[obra.papel] || "#fff");
  $("titulo").innerHTML = `<strong>${esc(obra.titulo)}</strong> ${esc(obra.autor)}`;

  const dibujar = n => `<img src="${esc(obra.paginas[n])}" alt="${esc(obra.titulo)}, página ${n + 1}" width="800" height="1200">`;

  const cierreDeMuestra = () =>
    `<div class="lector-final">` +
    `<p class="lector-fin">Fin de la muestra</p>` +
    `<h1>Así se va a leer tu historia</h1>` +
    `<p>${esc(obra.bio)}</p>` +
    `<div class="lector-final-acciones">` +
    `<a class="boton boton-rojo" href="index.html#sumate">Quiero publicar</a>` +
    `<a class="boton" href="index.html#sumario">Volver al sumario</a>` +
    `</div></div>`;

  const cierre = () => esMuestra ? cierreDeMuestra() :
    `<div class="lector-final">` +
    `<p class="lector-fin">Fin${obra.tipo === "piloto" ? " del piloto" : ""}</p>` +
    `<h1>${esc(obra.titulo)}</h1>` +
    `<p><strong>${esc(obra.autor)}.</strong> ${esc(obra.bio)}</p>` +
    `<div class="lector-final-acciones">` +
    `<a class="boton boton-rojo" href="index.html#votar">Votar esta historia</a>` +
    (siguienteObra ? `<a class="boton" href="lector.html?obra=${encodeURIComponent(siguienteObra.id)}">Leer la siguiente: ${esc(siguienteObra.titulo)}</a>` : `<a class="boton" href="index.html#galeria">Ver la galería</a>`) +
    `</div></div>`;

  function pintar() {
    document.body.dataset.modo = modo;
    $("modo").textContent = modo === "paginas" ? "Leer en tira" : "Leer por páginas";
    if (modo === "tira") {
      let todo = "";
      for (let i = 0; i < total; i++) todo += `<div class="lector-pagina">${dibujar(i)}</div>`;
      $("hoja").innerHTML = todo + cierre();
      $("pista").hidden = true;
      return;
    }
    const enCierre = actual >= total;
    $("hoja").innerHTML = enCierre ? cierre() : `<div class="lector-pagina">${dibujar(actual)}</div>`;
    $("cuenta").textContent = enCierre ? "Fin" : `${actual + 1} de ${total}`;
    $("anterior").disabled = actual === 0;
    $("siguiente").disabled = enCierre;
    $("zona-izq").hidden = $("zona-der").hidden = enCierre;
    $("pista").hidden = actual !== 0;
  }

  function ir(paso) {
    const destino = Math.max(0, Math.min(total, actual + paso));
    if (destino === actual) return;
    actual = destino;
    pintar();
    window.scrollTo(0, 0);
  }

  // Sentido de lectura: en "rtl" se avanza hacia la izquierda.
  const adelante = rtl ? "izq" : "der";
  $("zona-izq").setAttribute("aria-label", adelante === "izq" ? "Página siguiente" : "Página anterior");
  $("zona-der").setAttribute("aria-label", adelante === "der" ? "Página siguiente" : "Página anterior");
  $("zona-izq").addEventListener("click", () => ir(adelante === "izq" ? 1 : -1));
  $("zona-der").addEventListener("click", () => ir(adelante === "der" ? 1 : -1));
  $("pista").textContent = rtl ? "Esta historia se lee de derecha a izquierda. Tocá el lado izquierdo para avanzar." : "Tocá el lado derecho para avanzar.";

  // En el pie, los botones también siguen el sentido de lectura.
  $("anterior").addEventListener("click", () => ir(-1));
  $("siguiente").addEventListener("click", () => ir(1));

  document.addEventListener("keydown", e => {
    if (modo !== "paginas") return;
    if (e.key === "ArrowLeft") ir(rtl ? 1 : -1);
    else if (e.key === "ArrowRight") ir(rtl ? -1 : 1);
    else if (e.key === " " || e.key === "PageDown") { e.preventDefault(); ir(1); }
    else if (e.key === "PageUp") ir(-1);
  });

  // Deslizar: como al pasar la hoja de una revista de papel.
  let x0 = null;
  $("escena").addEventListener("touchstart", e => { x0 = e.changedTouches[0].clientX; }, { passive: true });
  $("escena").addEventListener("touchend", e => {
    if (x0 === null || modo !== "paginas") return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) < 50) return;
    const haciaLaDerecha = dx > 0;
    ir(haciaLaDerecha === rtl ? 1 : -1);
  }, { passive: true });

  $("modo").addEventListener("click", () => {
    modo = modo === "paginas" ? "tira" : "paginas";
    try { localStorage.setItem("revista-modo-lectura", modo); } catch (e) {}
    pintar();
    window.scrollTo(0, 0);
  });

  pintar();
})();
