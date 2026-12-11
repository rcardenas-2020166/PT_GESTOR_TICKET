import { ArrowRight, Loader2, UserCheck } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { FormAlert } from '@/components/ui/form-alert'
import { SelectField } from '@/components/ui/form-fields'
import { statusActionLabels } from '../ticket-labels'
import type { Agent, TicketStatus, TicketUser } from '../types'
import { DetailCard } from './ticket-detail'

type TicketActionsProps = {
  status: TicketStatus
  assignee: TicketUser | null
  currentUserId: string
  // agentes para el selector de "asignar a" //
  agents: Agent[]
  // siguiente estado permitido (null si ya está cerrado) //
  nextStatus: TicketStatus | null
  isBusy?: boolean
  errorMessage?: string | null
  // sin agentId = "asignarme" //
  onAssign: (agentId?: string) => void
  onChangeStatus: (status: TicketStatus) => void
}

function Hint({ children }: Readonly<{ children: ReactNode }>) {
  return <p className="text-xs leading-relaxed text-label">{children}</p>
}

// Acciones del agente: asignación y avance de estado //
export function TicketActions({
  status,
  assignee,
  currentUserId,
  agents,
  nextStatus,
  isBusy = false,
  errorMessage,
  onAssign,
  onChangeStatus,
}: Readonly<TicketActionsProps>) {
  const [selectedAgentId, setSelectedAgentId] = useState('')

  const isFinished = status === 'resolved' || status === 'closed'
  const isAssignedToMe = assignee?.id === currentUserId
  const otherAgents = agents.filter((agent) => agent.id !== assignee?.id)

  return (
    <DetailCard title="Acciones">
      <div className="space-y-5 p-5">
        {errorMessage && <FormAlert message={errorMessage} />}

        {/* Estado */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-label">Estado</p>
          {nextStatus && isAssignedToMe && (
            <Button onClick={() => onChangeStatus(nextStatus)} disabled={isBusy} className="w-full">
              {isBusy ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
              {statusActionLabels[nextStatus]}
            </Button>
          )}
          {nextStatus && !assignee && <Hint>Asígnate el ticket para poder cambiar su estado.</Hint>}
          {nextStatus && assignee && !isAssignedToMe && (
            <Hint>Solo {assignee.name} puede cambiar el estado de este ticket.</Hint>
          )}
          {!nextStatus && <Hint>El ticket está cerrado. No hay más acciones de estado.</Hint>}
        </div>

        {/* Asignación */}
        {!isFinished && (
          <div className="space-y-3 border-t border-line pt-5">
            <p className="text-xs font-medium text-label">Asignación</p>

            {!isAssignedToMe && (
              <Button variant="secondary" onClick={() => onAssign()} disabled={isBusy} className="w-full">
                <UserCheck className="size-4" />
                Asignarme
              </Button>
            )}

            {otherAgents.length > 0 && (
              <div className="space-y-2">
                <SelectField
                  id="assign-agent"
                  label="Asignar a otro agente"
                  placeholder="Selecciona un agente"
                  value={selectedAgentId}
                  options={otherAgents.map((agent) => ({ value: agent.id, label: agent.name }))}
                  onChange={(event) => setSelectedAgentId(event.target.value)}
                  disabled={isBusy}
                />
                <Button
                  variant="secondary"
                  onClick={() => onAssign(selectedAgentId)}
                  disabled={isBusy || !selectedAgentId}
                  className="w-full"
                >
                  Asignar
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </DetailCard>
  )
}
