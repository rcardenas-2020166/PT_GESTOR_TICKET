type LogoProps = {
  // icon: solo el símbolo · horizontal: símbolo + nombre del sistema //
  variant?: 'icon' | 'horizontal'
  className?: string
}

const sources = {
  icon: { light: '/brand/logo-icon.svg', dark: '/brand/logo-icon-dark.svg' },
  horizontal: { light: '/brand/logo-horizontal.svg', dark: '/brand/logo-horizontal-dark.svg' },
}

// Muestra la versión clara u oscura del logo según el tema activo //
export function Logo({ variant = 'horizontal', className = '' }: Readonly<LogoProps>) {
  const { light, dark } = sources[variant]

  return (
    <>
      <img src={light} alt="Gestor de Tickets" className={`${className} dark:hidden`} />
      <img src={dark} alt="Gestor de Tickets" className={`${className} hidden dark:block`} />
    </>
  )
}
