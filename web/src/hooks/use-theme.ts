import { useState } from 'react'
import { writeStorage } from '../lib/storage'

type Theme = 'light' | 'dark'

// El script de index.html ya aplicó la clase .dark antes de montar React //
function getCurrentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

// Cambia el tema sin que se animen los colores de los componentes que tienen transition //
function applyTheme(theme: Theme) {
  const root = document.documentElement

  root.classList.add('theme-switching')
  root.classList.toggle('dark', theme === 'dark')

  // leer un estilo obliga al navegador a pintar los colores nuevos ya, con las transiciones apagadas //
  globalThis.getComputedStyle(root).getPropertyValue('color')

  // en el siguiente frame se reactivan las transiciones (hover, sidebar, etc.) //
  requestAnimationFrame(() => root.classList.remove('theme-switching'))
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getCurrentTheme)

  function toggleTheme() {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark'
    applyTheme(nextTheme)
    writeStorage('theme', nextTheme)
    setTheme(nextTheme)
  }

  return { theme, toggleTheme }
}
