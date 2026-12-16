/** Convierte "assets/fotos/x.jpg" en una ruta válida sin importar dónde se publique la web. */
export function ruta(p) {
  if (!p) return p
  if (/^(https?:|data:|blob:)/.test(p)) return p
  return import.meta.env.BASE_URL + p.replace(/^\.?\/?(public\/)?/, '')
}
