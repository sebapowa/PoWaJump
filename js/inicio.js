// Portada, sumario, galería, convocatoria y votación.

(async function () {
  const { PAPELES, esc } = window.Revista;
  const $ = id => document.getElementById(id);

  let R;
  try {
    R = await window.Revista.cargar();
  } catch (e) {
    window.Revista.avisarFalla(document.querySelector("main"));
    return;
  }

  const CLAVE_VOTO = `revista-n${R.numero}-voto`;
  const MAX_COMENTARIO = 600;
  const COLORES = Object.keys(PAPELES);
  const hayObras = R.obras.length > 0;
  const tipoDe = o => (o.tipo === "piloto" ? "Piloto" : "One-shot");
  const sentidoDe = o => (o.sentido === "rtl" ? "se lee de derecha a izquierda" : "se lee de izquierda a derecha");
  const enlace = o => `lector.html?obra=${encodeURIComponent(o.id)}`;
  const primeraPagina = o => `<img src="${esc(o.paginas[0])}" alt="" width="800" height="1200">`;
  const enlaceMuestra = R.muestra ? enlace(R.muestra) : "";

  // --- Portada ---
  document.title = `${R.nombre} #${R.numero}`;
  $("cabezal").textContent = R.nombre;
  $("tapa-num").textContent = `Número ${R.numero}`;
  $("tapa-fecha").textContent = R.fecha;
  $("tapa-lema").textContent = R.lema;
  $("aviso").textContent = R.aviso || "";
  $("aviso").hidden = !R.aviso;
  $("pie-texto").textContent = `${R.nombre}, número ${R.numero}. ${R.fecha}.`;

  // La tapa propia es una figura sin fondo: va directo sobre los rayos, sin marco.
  // Si no hay, se usa la portadilla de la primera historia.
  const destinoTapa = hayObras ? enlace(R.obras[0]) : "#sumate";
  $("tapa-lamina").href = destinoTapa;
  $("tapa-lamina").setAttribute("aria-label", hayObras ? `Leer ${R.obras[0].titulo}` : "Publicá en la revista");
  if (R.portada) $("tapa-lamina").innerHTML = `<img src="${esc(R.portada)}" alt="" width="800" height="1200">`;
  else if (hayObras) $("tapa-lamina").innerHTML = primeraPagina(R.obras[0]);
  $("tapa-lamina").classList.toggle("tapa-lamina-suelta", Boolean(R.portada));

  $("tapa-titulares").innerHTML = R.obras
    .map(o => `<li style="--papel:${PAPELES[o.papel]}"><a href="${enlace(o)}"><strong>${esc(o.titulo)}</strong><span>${esc(o.autor)}</span></a></li>`)
    .join("");
  $("tapa-titulares").hidden = !hayObras;
  $("empezar").textContent = hayObras ? "Empezar a leer" : "Quiero publicar";
  $("empezar").href = destinoTapa;

  // --- Sumario: las historias publicadas y, después, los lugares que quedan libres ---
  let desde = 3; // la tapa y el sumario ocupan las dos primeras
  const filas = R.obras.map(o => {
    const fila =
      `<li style="--papel:${PAPELES[o.papel]}"><a href="${enlace(o)}">` +
      `<span class="sumario-pagina" aria-label="Página ${desde}">${desde}</span>` +
      `<span class="sumario-miniatura" aria-hidden="true">${primeraPagina(o)}</span>` +
      `<span class="sumario-texto">` +
      `<strong>${esc(o.titulo)}</strong>` +
      `<span class="sumario-autor">por ${esc(o.autor)}</span>` +
      `<span class="sumario-gancho">${esc(o.gancho)}</span>` +
      `<span class="sumario-ficha">${tipoDe(o)}, ${o.paginas.length} páginas, ${sentidoDe(o)}</span>` +
      `</span></a></li>`;
    desde += o.paginas.length;
    return fila;
  });
  const libres = Math.max(0, (R.lugares || 0) - R.obras.length);
  for (let i = 0; i < libres; i++) {
    const papel = PAPELES[COLORES[(R.obras.length + i) % COLORES.length]];
    filas.push(
      `<li class="sumario-libre" style="--papel:${papel}"><a href="#sumate">` +
      `<span class="sumario-texto">` +
      `<strong>Lugar libre</strong>` +
      `<span class="sumario-gancho">Acá puede ir tu historia: un one-shot o el piloto de una serie.</span>` +
      `<span class="sumario-ficha">Cómo publicar</span>` +
      `</span></a></li>`
    );
  }
  $("lista-sumario").innerHTML = filas.join("");
  $("sumario-bajada").textContent = hayObras
    ? libres > 0 ? `Quedan ${libres} lugares libres para historias nuevas.` : ""
    : `Este número todavía no tiene historias. Hay ${libres} lugares libres para quien quiera publicar la suya.`;

  // --- Galería ---
  const imagenDe = g => `<img src="${esc(g.imagen)}" alt="${esc(g.titulo)}" width="800" height="1000" loading="lazy">`;
  const laminas = R.galeria.map(
    (g, i) => `<li><button type="button" data-i="${i}">${imagenDe(g)}<span><strong>${esc(g.titulo)}</strong> ${esc(g.autor)}</span></button></li>`
  );
  const libresGaleria = Math.max(0, (R.lugaresGaleria || 0) - R.galeria.length);
  for (let i = 0; i < libresGaleria; i++) {
    const papel = PAPELES[COLORES[(R.galeria.length + i) % COLORES.length]];
    laminas.push(`<li class="galeria-libre" style="--papel:${papel}"><a href="#sumate"><strong>Lugar libre</strong><span>para tu ilustración</span></a></li>`);
  }
  $("lista-galeria").innerHTML = laminas.join("");
  $("galeria-bajada").textContent = R.galeria.length
    ? "Ilustraciones sueltas. Tocá una para verla grande."
    : "Ilustraciones sueltas, para quien dibuja y todavía no tiene una historia. Estos lugares están libres.";
  $("lista-galeria").addEventListener("click", e => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    const g = R.galeria[Number(b.dataset.i)];
    $("lamina-imagen").innerHTML = imagenDe(g);
    $("lamina-texto").innerHTML = `<strong>${esc(g.titulo)}</strong>, de ${esc(g.autor)}`;
    $("lamina").showModal();
  });
  $("lamina").addEventListener("click", e => {
    if (e.target === $("lamina")) $("lamina").close();
  });

  // --- Convocatoria ---
  $("sumate-contacto").textContent = R.contacto
    ? `Mandá tu obra a: ${R.contacto}`
    : "Todavía no abrimos la recepción de obras. Cuando abra, acá va a estar cómo mandar la tuya.";
  $("sumate-muestra").hidden = !enlaceMuestra;
  if (enlaceMuestra) $("sumate-muestra").href = enlaceMuestra;

  // --- Votación ---
  // Se guarda { obras: [ids], comentario: "texto" }. Sin historias publicadas queda solo el comentario.
  let guardado = { obras: [], comentario: "" };
  try {
    const previo = JSON.parse(localStorage.getItem(CLAVE_VOTO));
    if (Array.isArray(previo)) guardado.obras = previo;
    else if (previo) guardado = { obras: previo.obras || [], comentario: previo.comentario || "" };
  } catch (e) {}
  guardado.obras = guardado.obras.filter(id => R.obras.some(o => o.id === id));
  const yaVoto = () => guardado.obras.length > 0 || guardado.comentario !== "";
  const guardar = hayObras ? "Guardar mi voto" : "Guardar mi comentario";
  const cambiar = hayObras ? "Cambiar mi voto" : "Cambiar mi comentario";

  $("cupon-titulo").textContent = hayObras ? "¿Cuál tiene que seguir?" : "¿Qué te gustaría leer?";
  $("cupon-bajada").textContent = hayObras
    ? `Marcá hasta ${R.maxVotos} historias, contanos qué te gustó, o las dos cosas. Las más votadas vuelven en el próximo número.`
    : "Cuando haya historias vas a poder votar cuáles siguen. Mientras tanto, contanos qué te gustaría encontrar en la revista.";
  $("cupon-etiqueta").textContent = hayObras ? "¿Qué te gustó, o qué más querés decirnos?" : "Tu comentario";
  $("cupon-ayuda").textContent = hayObras
    ? "Es opcional. Puede ser por qué elegiste esas historias, qué le cambiarías a alguna o qué te gustaría leer en la revista."
    : "Géneros, tipos de historia, autores que te gustaría ver, o lo que quieras decir.";
  $("cupon-opciones").hidden = !hayObras;
  $("cupon-opciones").innerHTML = R.obras
    .map(o => `<li style="--papel:${PAPELES[o.papel]}"><label><input type="checkbox" name="voto" value="${esc(o.id)}"${guardado.obras.includes(o.id) ? " checked" : ""}><span><strong>${esc(o.titulo)}</strong> ${esc(o.autor)}</span></label></li>`)
    .join("");
  $("cupon-comentario").maxLength = MAX_COMENTARIO;
  $("cupon-comentario").value = guardado.comentario;

  const casillas = [...document.querySelectorAll('#cupon input[name="voto"]')];
  const marcadas = () => casillas.filter(c => c.checked);
  const comentario = () => $("cupon-comentario").value.trim();

  function actualizar(mensaje) {
    const n = marcadas().length;
    casillas.forEach(c => (c.disabled = !c.checked && n >= R.maxVotos));
    $("cupon-boton").disabled = n === 0 && comentario() === "";
    $("cupon-boton").textContent = yaVoto() ? cambiar : guardar;
    $("cupon-cuenta").textContent = `${$("cupon-comentario").value.length} de ${MAX_COMENTARIO}`;
    let estado = mensaje;
    if (!estado && !hayObras) estado = comentario() === "" ? "Todavía no escribiste nada." : "";
    else if (!estado && n === 0) estado = comentario() === "" ? "Todavía no marcaste ninguna ni escribiste nada." : "Podés guardar solo tu comentario.";
    else if (!estado) estado = n >= R.maxVotos ? `Ya marcaste ${R.maxVotos}. Desmarcá una para cambiar.` : `Marcaste ${n} de ${R.maxVotos}.`;
    $("cupon-estado").textContent = estado;
  }

  $("cupon").addEventListener("change", () => actualizar());
  $("cupon-comentario").addEventListener("input", () => actualizar());
  $("cupon").addEventListener("submit", e => {
    e.preventDefault();
    guardado = { obras: marcadas().map(c => c.value), comentario: comentario() };
    try {
      localStorage.setItem(CLAVE_VOTO, JSON.stringify(guardado));
      actualizar(hayObras ? "Voto guardado en este dispositivo." : "Comentario guardado en este dispositivo.");
    } catch (err) {
      actualizar("No se pudo guardar: el navegador tiene bloqueado el almacenamiento.");
    }
  });
  actualizar(yaVoto() ? (hayObras ? "Ya votaste en este número. Podés cambiar tu voto." : "Ya dejaste tu comentario. Podés cambiarlo.") : "");
})();
