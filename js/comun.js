// Lo que comparten la portada y el lector: colores de papel y la carga del contenido.
// El contenido vive en datos/revista.json, el mismo archivo que usa el programa de escritorio.

window.Revista = {
  PAPELES: {
    rosa: "#f6cfd6",
    verde: "#cfe6c4",
    amarillo: "#f8e68a",
    celeste: "#c2e2f0",
    lila: "#dccdf0"
  },

  esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  },

  async cargar() {
    const r = await fetch("datos/revista.json", { cache: "no-cache" });
    if (!r.ok) throw new Error("No se pudo leer datos/revista.json");
    return r.json();
  },

  // Si el contenido no carga, se dice por qué y qué hacer.
  avisarFalla(donde) {
    donde.innerHTML =
      '<p class="falla">No se pudo cargar la revista. Si la abriste haciendo doble clic en el archivo, ' +
      "abrila desde el servidor local o desde la dirección publicada.</p>";
  }
};
