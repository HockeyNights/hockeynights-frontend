/**
 * SPEC-FR-3.1.1, SPEC-FR-3.1.2, SPEC-FR-3.2.1, SPEC-FR-3.2.2
 * SPEC-FR-21.1.2
 * HOCFRONT-25 — fetchTeam
 */

import {normalizeClub} from '@/entities/club/lib/normalizeClub'
import type {Club} from '@/entities/club/model'
import type {GameEvent} from '@/entities/event'
import {normalizeGameEvent} from '@/entities/event/lib/normalizeGameEvent'
import type {
  CreateTeamPayload,
  RosterMember,
  StaffContactRequest,
  StaffContactRequestPayload,
  Team,
  TeamInvite,
  TeamRole,
  TeamsFilterParams,
  TrainingLineupAssignment,
} from '@/entities/team/model'
import {apiList, apiRequest} from '@/shared/api/client'

/**
 * @spec SPEC-FR-3.1.1 - Список команд
 */
export async function fetchTeams(filters: TeamsFilterParams = {}): Promise<Team[]> {
  const params = new URLSearchParams()
  if (filters.leagueId) params.set('leagueId', filters.leagueId)
  if (filters.q) params.set('q', filters.q)
  if (filters.playerId) params.set('playerId', filters.playerId)
  if (filters.city) params.set('city', filters.city)
  if (filters.skillLevel) params.set('skillLevel', filters.skillLevel)

  const query = params.toString()
  const teams = await apiList<Team>(`/teams${query ? `?${query}` : ''}`, 'items')
  return teams.map((team) => ({...team, memberIds: team.memberIds ?? []}))
}

/**
 * HOCFRONT-25 / TASK-04-03 — Публичный профиль команды
 */
export async function fetchTeam(teamId: string): Promise<Team> {
  const team = await apiRequest<Team>(`/teams/${teamId}`)
  return {...team, memberIds: team.memberIds ?? []}
}

/**
 * @spec SPEC-FR-3.1.1 - Создать команду
 */
export async function createTeam(payload: CreateTeamPayload): Promise<Team> {
  const team = await apiRequest<Team>('/teams', {method: 'POST', body: payload})
  return {...team, memberIds: team.memberIds ?? []}
}

/**
 * @spec SPEC-FR-3.2.1 - Получить состав команды
 */
export function fetchTeamRoster(teamId: string): Promise<RosterMember[]> {
  return apiList<RosterMember>(`/teams/${teamId}/roster`, 'members')
}

/**
 * @spec SPEC-FR-3.2.2 - Изменить статус участника
 */
export function updateRosterMemberStatus(
  teamId: string,
  userId: string,
  rosterStatus: RosterMember['rosterStatus'],
): Promise<RosterMember> {
  return apiRequest<RosterMember>(`/teams/${teamId}/roster/${userId}`, {
    method: 'PATCH',
    body: {rosterStatus},
  })
}

/**
 * @spec SPEC-FR-21.1.5 - Изменить роль участника команды
 */
export function updateTeamMemberRole(
  teamId: string,
  userId: string,
  teamRole: TeamRole,
): Promise<RosterMember> {
  return apiRequest<RosterMember>(`/teams/${teamId}/roles/${userId}`, {
    method: 'PATCH',
    body: {teamRole},
  })
}

/**
 * @spec SPEC-FR-3.1.2 - Добавить игрока в команду
 */
export function addTeamMember(teamId: string, userId: string): Promise<RosterMember> {
  return apiRequest<RosterMember>(`/teams/${teamId}/members`, {
    method: 'POST',
    body: {userId},
  })
}

/**
 * @spec SPEC-FR-21.1.2 - Пригласить незарегистрированного игрока по email
 */
export function inviteTeamMemberByEmail(teamId: string, email: string): Promise<TeamInvite> {
  return apiRequest<TeamInvite>(`/teams/${teamId}/invites`, {
    method: 'POST',
    body: {email},
  })
}

/** @spec SPEC-FR-21.1.2 - Получить историю email-инвайтов команды */
export function fetchTeamInvites(teamId: string): Promise<TeamInvite[]> {
  return apiList<TeamInvite>(`/teams/${teamId}/invites`, 'invites')
}

/** @spec SPEC-FR-24.3.2 - Тренировки команды для раскладки */
export async function fetchTeamTrainingEvents(teamId: string): Promise<GameEvent[]> {
  const events = await apiList<GameEvent>(`/teams/${teamId}/training-events`, 'items')
  return events.map(normalizeGameEvent)
}

/** HOCFRONT-25 — календарь команды (игры + тренировки) */
export async function fetchTeamCalendarEvents(teamId: string): Promise<GameEvent[]> {
  const events = await apiList<GameEvent>(`/teams/${teamId}/calendar`, 'items')
  return events.map(normalizeGameEvent)
}

/** @spec SPEC-FR-21.1.6 - Получить раскладку тренировки */
export async function fetchTrainingLineup(
  teamId: string,
  eventId: string,
): Promise<TrainingLineupAssignment[]> {
  const data = await apiRequest<
    TrainingLineupAssignment[] | {assignments?: TrainingLineupAssignment[]}
  >(`/teams/${teamId}/training-lineup/${eventId}`)
  return Array.isArray(data) ? data : (data.assignments ?? [])
}

/** @spec SPEC-FR-21.1.6 - Сохранить раскладку тренировки */
export async function updateTrainingLineup(
  teamId: string,
  eventId: string,
  assignments: TrainingLineupAssignment[],
): Promise<TrainingLineupAssignment[]> {
  const data = await apiRequest<
    TrainingLineupAssignment[] | {assignments?: TrainingLineupAssignment[]}
  >(`/teams/${teamId}/training-lineup/${eventId}`, {
    method: 'PUT',
    body: assignments,
  })
  return Array.isArray(data) ? data : (data.assignments ?? assignments)
}

/** @spec SPEC-FR-24.4.3 - Профиль клуба для выбранной команды */
export async function fetchTeamClubProfile(teamId: string): Promise<Club | null> {
  const data = await apiRequest<Club | null | {club?: Club | null}>(`/teams/${teamId}/club-profile`)
  if (!data) return null
  if ('id' in data) return normalizeClub(data)
  return data.club ? normalizeClub(data.club) : null
}

/** HOCFRONT-25 / TASK-04-05 — заявка в штаб команды (MVP без мессенджера) */
export function submitStaffContactRequest(
  teamId: string,
  payload: StaffContactRequestPayload,
): Promise<StaffContactRequest> {
  return apiRequest<StaffContactRequest>(`/teams/${teamId}/staff-contact`, {
    method: 'POST',
    body: payload,
  })
}
