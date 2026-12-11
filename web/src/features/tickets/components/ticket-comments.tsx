import { Loader2, MessageSquare, Send } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { FormAlert } from '@/components/ui/form-alert'
import { UserAvatar } from '@/components/ui/user-avatar'
import { formatDateTime, formatRelativeDate } from '@/lib/format'
import type { TicketComment } from '../types'
import { DetailCard } from './ticket-detail'

type TicketCommentsProps = {
  comments: TicketComment[]
  // si es false se oculta el formulario (p. ej. ticket cerrado o sin permiso) //
  canComment: boolean
  disabledReason?: string
  isSubmitting?: boolean
  errorMessage?: string | null
  // devuelve true si se guardó, para limpiar el campo //
  onSubmit: (content: string) => Promise<boolean>
}

const MAX_LENGTH = 2000

// Conversación del ticket: lista de comentarios + formulario //
export function TicketComments({
  comments,
  canComment,
  disabledReason,
  isSubmitting = false,
  errorMessage,
  onSubmit,
}: Readonly<TicketCommentsProps>) {
  const [content, setContent] = useState('')

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const saved = await onSubmit(content)
    if (saved) setContent('')
  }

  return (
    <DetailCard
      title="Comentarios"
      actions={<span className="text-xs text-label">{comments.length}</span>}
    >
      {comments.length === 0 ? (
        <EmptyState icon={MessageSquare} title="Sin comentarios todavía" description="Usa los comentarios para dar seguimiento al problema." />
      ) : (
        <ul className="divide-y divide-line">
          {comments.map((comment) => (
            <li key={comment.id} className="flex gap-3 px-5 py-4">
              <UserAvatar name={comment.author.name} size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-sm font-semibold text-strong">{comment.author.name}</span>
                  {comment.author.role === 'agent' && (
                    <span className="rounded bg-active px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-active-fg">
                      Soporte
                    </span>
                  )}
                  <time dateTime={comment.createdAt} title={formatDateTime(comment.createdAt)} className="text-xs text-label">
                    {formatRelativeDate(comment.createdAt)}
                  </time>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-body">{comment.content}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-line bg-page/60 p-4 sm:px-5">
        {canComment ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            {errorMessage && <FormAlert message={errorMessage} />}
            <label htmlFor="comment" className="sr-only">
              Escribe un comentario
            </label>
            <textarea
              id="comment"
              rows={3}
              value={content}
              maxLength={MAX_LENGTH}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Escribe un comentario…"
              className="w-full resize-y rounded-lg border border-line bg-surface px-3 py-2.5 text-sm leading-relaxed text-strong outline-none transition placeholder:text-icon focus:border-accent focus:ring-4 focus:ring-accent/15"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs tabular-nums text-label">
                {content.length}/{MAX_LENGTH}
              </span>
              <Button type="submit" disabled={isSubmitting || content.trim().length === 0}>
                {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                {isSubmitting ? 'Enviando…' : 'Comentar'}
              </Button>
            </div>
          </form>
        ) : (
          <p className="text-center text-xs text-label">{disabledReason ?? 'No puedes comentar en este ticket.'}</p>
        )}
      </div>
    </DetailCard>
  )
}
