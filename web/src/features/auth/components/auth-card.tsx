import { Moon, Sun } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTheme } from '@/hooks/use-theme'
import { Logo } from '@/components/brand/logo'

type AuthCardProps = {
    title : string,
    description : string,
    children : ReactNode,
    footer? : ReactNode
}

// Esta será la estructura que comparte el Login y el Registro //
export function AuthCard({title, description, children, footer} : Readonly<AuthCardProps>)
{
    const { theme, toggleTheme } = useTheme()
    const themeLabel = theme === 'dark' ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'

    return (
        <main className="relative flex min-h-screen items-center justify-center px-4 py-12">
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-lg text-icon transition-colors hover:bg-hover hover:text-strong"
        >
            {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>

        <div className="w-full max-w-sm">
            <div className="mb-8 flex justify-center">
                <Logo variant="horizontal" className="h-10 w-auto" />
            </div>

            <div className="rounded-xl border border-line bg-surface p-6 sm:p-8">
                <h1 className="text-xl font-semibold text-strong">{title}</h1>
                <p className="mt-1 text-sm text-label">{description}</p>
                <div className="mt-6">{children}</div>
            </div>

            {footer && <p className="mt-6 text-center text-sm text-label">{footer}</p>}
        </div>
        </main>
  )
}