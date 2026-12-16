// The standalone HTML supplies blob URLs. Vite serves the same files directly.
export function media(path) {
  return window.portfolioFiles?.[path] ?? path
}
