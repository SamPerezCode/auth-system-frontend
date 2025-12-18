export function getErrorMessage(err: unknown, fallback = "Ocurrió un error inesperado."): string {
  if (err instanceof Error) {
    const msg = err.message?.trim();
    return msg ? msg : fallback;
  }
  return fallback;
}
