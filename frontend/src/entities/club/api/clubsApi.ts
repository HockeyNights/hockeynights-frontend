/**
 * HOCFRONT-25 — API клуба / кабинета клуба
 */

import {normalizeClub} from '@/entities/club/lib/normalizeClub'
import type {Club, CreatePrivateClubTrainingPayload, UpdateClubPayload} from '@/entities/club/model'
import type {GameEvent} from '@/entities/event'
import {normalizeGameEvent} from '@/entities/event/lib/normalizeGameEvent'
import type {CreateTrainingLineupDraftPayload, TrainingLineupDraft} from '@/entities/team'
import {apiList, apiRequest} from '@/shared/api/client'

export async function fetchClub(clubId: string): Promise<Club> {
  return normalizeClub(await apiRequest<Club>(`/clubs/${clubId}`))
}

export async function updateClubProfile(clubId: string, patch: UpdateClubPayload): Promise<Club> {
  return normalizeClub(await apiRequest<Club>(`/clubs/${clubId}`, {method: 'PATCH', body: patch}))
}

export async function fetchClubCalendar(clubId: string): Promise<GameEvent[]> {
  const events = await apiList<GameEvent>(`/clubs/${clubId}/calendar`, 'items')
  return events.map(normalizeGameEvent)
}

export async function fetchClubPrivateTrainings(clubId: string): Promise<GameEvent[]> {
  const events = await apiList<GameEvent>(`/clubs/${clubId}/private-trainings`, 'items')
  return events.map(normalizeGameEvent)
}

export async function createClubPrivateTraining(
  clubId: string,
  payload: CreatePrivateClubTrainingPayload,
): Promise<GameEvent> {
  return normalizeGameEvent(
    await apiRequest<GameEvent>(`/clubs/${clubId}/private-trainings`, {
      method: 'POST',
      body: payload,
    }),
  )
}

/** HOCFRONT-25 — черновики тренировок с раскладкой */
export function fetchTrainingLineupDrafts(clubId: string): Promise<TrainingLineupDraft[]> {
  return apiList<TrainingLineupDraft>(`/clubs/${clubId}/training-drafts`, 'items')
}

export function createTrainingLineupDraft(
  clubId: string,
  payload: CreateTrainingLineupDraftPayload,
): Promise<TrainingLineupDraft> {
  return apiRequest<TrainingLineupDraft>(`/clubs/${clubId}/training-drafts`, {
    method: 'POST',
    body: payload,
  })
}

export function submitTrainingDraftForApproval(
  clubId: string,
  draftId: string,
): Promise<TrainingLineupDraft> {
  return apiRequest<TrainingLineupDraft>(`/clubs/${clubId}/training-drafts/${draftId}/submit`, {
    method: 'POST',
  })
}

export function approveTrainingDraft(
  clubId: string,
  draftId: string,
): Promise<TrainingLineupDraft> {
  return apiRequest<TrainingLineupDraft>(`/clubs/${clubId}/training-drafts/${draftId}/approve`, {
    method: 'POST',
  })
}

export function rejectTrainingDraft(
  clubId: string,
  draftId: string,
  reason: string,
): Promise<TrainingLineupDraft> {
  return apiRequest<TrainingLineupDraft>(`/clubs/${clubId}/training-drafts/${draftId}/reject`, {
    method: 'POST',
    body: {reason},
  })
}

export function publishTrainingDraft(
  clubId: string,
  draftId: string,
): Promise<{draft: TrainingLineupDraft; event: GameEvent; messageIds: string[]}> {
  return apiRequest(`/clubs/${clubId}/training-drafts/${draftId}/publish`, {method: 'POST'})
}
