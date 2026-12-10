// localStorage puede lanzar error (modo privado, permisos bloqueados) //
// estas funciones fallan en silencio y la app sigue con sus valores por defecto //

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // la preferencia solo dura mientras la pestaña siga abierta //
  }
}
