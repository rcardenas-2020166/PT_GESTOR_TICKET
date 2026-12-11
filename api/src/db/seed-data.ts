import type { TicketCategory, TicketPriority, TicketStatus, UserRole } from './schema'

// Datos de prueba del seed. Las fechas son relativas  //
// para que la alerta de +48 h sin asignar funcione sin importar cuándo se corra //

export type SeedUser = { name: string; email: string; role: UserRole }

export type SeedTicket = {
    title: string
    description: string
    category: TicketCategory
    priority: TicketPriority
    createdBy: string                 // email del creador
    assignedTo?: string               // email del agente asignado
    createdHoursAgo: number
    // cambios de estado después de "open", en orden (los hace el agente asignado) //
    transitions: { to: TicketStatus; hoursAgo: number }[]
    comments: { author: string; hoursAgo: number; content: string }[]
}

export const seedUsers: SeedUser[] = [
    { name: 'Rodrigo Agente', email: 'agente@example.com', role: 'agent' },
    { name: 'Lucía Soporte', email: 'agente2@example.com', role: 'agent' },
    { name: 'Gerardo Empleado', email: 'empleado@example.com', role: 'employee' },
    { name: 'Ana López', email: 'empleado2@example.com', role: 'employee' },
]

export const seedTickets: SeedTicket[] = [
    // ── Abiertos ──────────────────────────────────────────────
    {
        title: 'La PC de recepción no enciende',
        description: 'Desde esta mañana la computadora de recepción no prende. Ya revisé que esté conectada y el botón no hace nada.',
        category: 'hardware',
        priority: 'critical',
        createdBy: 'empleado@example.com',
        createdHoursAgo: 1,
        transitions: [],
        comments: [],
    },
    {
        title: 'Error al exportar reportes a Excel',
        description: 'Al exportar el reporte mensual de ventas aparece "Error inesperado" y el archivo no se descarga.',
        category: 'software',
        priority: 'medium',
        createdBy: 'empleado2@example.com',
        assignedTo: 'agente@example.com',
        createdHoursAgo: 4,
        transitions: [],
        comments: [
            { author: 'agente@example.com', hoursAgo: 3, content: 'Lo tomo. ¿Te pasa con todos los reportes o solo con el mensual?' },
        ],
    },
    {
        title: 'Teclado con teclas que no responden',
        description: 'Las teclas A, S y D de mi teclado no funcionan. Necesito un reemplazo.',
        category: 'hardware',
        priority: 'low',
        createdBy: 'empleado@example.com',
        createdHoursAgo: 55,          // +48 h sin asignar
        transitions: [],
        comments: [],
    },
    {
        title: 'Solicitud de licencia de Microsoft Office',
        description: 'Soy nueva en el área de ventas y necesito una licencia de Office para trabajar con hojas de cálculo.',
        category: 'software',
        priority: 'medium',
        createdBy: 'empleado2@example.com',
        createdHoursAgo: 72,          // +48 h sin asignar
        transitions: [],
        comments: [],
    },

    // ── En progreso ───────────────────────────────────────────
    {
        title: 'El Wi-Fi del piso 2 se desconecta constantemente',
        description: 'La conexión inalámbrica del piso 2 se cae cada 10 a 15 minutos desde ayer.',
        category: 'network',
        priority: 'medium',
        createdBy: 'empleado2@example.com',
        assignedTo: 'agente2@example.com',
        createdHoursAgo: 8,
        transitions: [{ to: 'in_progress', hoursAgo: 6 }],
        comments: [
            { author: 'agente2@example.com', hoursAgo: 5, content: 'Estoy revisando el access point del piso 2, parece que se está reiniciando solo.' },
        ],
    },
    {
        title: 'Sin acceso a la VPN desde casa',
        description: 'Desde ayer no puedo conectarme a la VPN. El cliente muestra "Error de autenticación" aunque la contraseña es correcta.',
        category: 'access',
        priority: 'high',
        createdBy: 'empleado@example.com',
        assignedTo: 'agente@example.com',
        createdHoursAgo: 26,
        transitions: [{ to: 'in_progress', hoursAgo: 20 }],
        comments: [
            { author: 'agente@example.com', hoursAgo: 19, content: '¿Cambiaste tu contraseña recientemente?' },
            { author: 'empleado@example.com', hoursAgo: 18, content: 'Sí, el lunes, por la política de 90 días.' },
            { author: 'agente@example.com', hoursAgo: 17, content: 'Gracias. El certificado de la VPN quedó con la contraseña anterior, lo estoy regenerando.' },
        ],
    },

    // ── Resueltos ─────────────────────────────────────────────
    {
        title: 'Outlook se cierra al abrir adjuntos',
        description: 'Cada vez que abro un PDF adjunto en Outlook, el programa se cierra sin mostrar ningún error.',
        category: 'software',
        priority: 'high',
        createdBy: 'empleado@example.com',
        assignedTo: 'agente@example.com',
        createdHoursAgo: 50,
        transitions: [
            { to: 'in_progress', hoursAgo: 46 },
            { to: 'resolved', hoursAgo: 30 },
        ],
        comments: [
            { author: 'agente@example.com', hoursAgo: 31, content: 'Actualicé Office y reparé el visor de PDF. ¿Puedes probar de nuevo?' },
            { author: 'empleado@example.com', hoursAgo: 30, content: 'Ya funciona, ¡gracias!' },
        ],
    },
    {
        title: 'Solicitud de monitor adicional',
        description: 'Para mi trabajo de diseño necesito un segundo monitor.',
        category: 'other',
        priority: 'low',
        createdBy: 'empleado2@example.com',
        assignedTo: 'agente2@example.com',
        createdHoursAgo: 96,
        transitions: [
            { to: 'in_progress', hoursAgo: 90 },
            { to: 'resolved', hoursAgo: 70 },
        ],
        comments: [
            { author: 'agente2@example.com', hoursAgo: 70, content: 'El monitor ya está instalado en tu escritorio.' },
        ],
    },

    // ── Cerrados ──────────────────────────────────────────────
    {
        title: 'Restablecer contraseña del ERP',
        description: 'Olvidé mi contraseña del sistema ERP y quedé bloqueado tras varios intentos.',
        category: 'access',
        priority: 'critical',
        createdBy: 'empleado@example.com',
        assignedTo: 'agente2@example.com',
        createdHoursAgo: 120,
        transitions: [
            { to: 'in_progress', hoursAgo: 119 },
            { to: 'resolved', hoursAgo: 118 },
            { to: 'closed', hoursAgo: 100 },
        ],
        comments: [
            { author: 'agente2@example.com', hoursAgo: 118, content: 'Desbloqueé tu usuario y te envié una contraseña temporal por correo.' },
        ],
    },
    {
        title: 'Instalar impresora en el área de ventas',
        description: 'Llegó la impresora nueva para el área de ventas y hay que instalarla en red.',
        category: 'hardware',
        priority: 'low',
        createdBy: 'empleado2@example.com',
        assignedTo: 'agente@example.com',
        createdHoursAgo: 200,
        transitions: [
            { to: 'in_progress', hoursAgo: 190 },
            { to: 'resolved', hoursAgo: 150 },
            { to: 'closed', hoursAgo: 140 },
        ],
        comments: [],
    },
]
