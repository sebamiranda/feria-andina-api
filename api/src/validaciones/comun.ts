// Helpers de validación compartidos por las rutas.
// Reciben `unknown` y devuelven un valor seguro o `null`.
export function enteroPositivo(valor: unknown): number | null {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function enteroNoNegativo(valor: unknown): number | null {
  const n = Number(valor);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

export function numeroPositivo(valor: unknown): number | null {
  const n = Number(valor);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function textoNoVacio(valor: unknown): string | null {
  if (typeof valor !== 'string') {
    return null;
  }

  const texto = valor.trim();
  return texto === '' ? null : texto;
}
