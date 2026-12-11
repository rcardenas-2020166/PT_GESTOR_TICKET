import { db } from '../db';
import { comment } from '../db/schema'
import { conflict, forbidden } from '../lib/error';
import type { AuthUser } from '../types';
import type { CreateCommentInput } from '../validators/comment.validator';
import { findAccessibleTicket } from './ticket.service';

// agregar un comentario solo puede si es el asignado o el que lo creo
export async function addComment(actor: AuthUser, ticketId : string, input : CreateCommentInput)
{
    // existe el ticket y se puede ver
    const current = await findAccessibleTicket(actor, ticketId)

    // validar si es el creador o el que esta dando seguimiento
    const isCreator = current.createdBy === actor.id
    const isAssignee = current.assignedTo === actor.id

    if(!isCreator && !isAssignee)
    {
        throw forbidden('Solo quien creó el ticket o el agente asignado puede comentar el ticket')
    }

    // ticket cerrado ya no tiene sentido comentar
    if(current.status === 'closed')
    {
        throw conflict('No se puede comentar un ticket cerrado')
    }

    const [created] = await db.insert(comment)
        .values({ ticketId, userId : actor.id, content : input.content })
        .returning()

    return created!
}