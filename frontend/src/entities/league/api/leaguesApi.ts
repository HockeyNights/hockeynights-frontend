/**
 * SPEC-FR-7.1.1, SPEC-FR-7.1.2, SPEC-FR-7.2.1, SPEC-FR-7.2.2
 */

import type {
  League,
  LeagueAnalytics,
  LeagueApplicationPayload,
  LeagueDivision,
  LeagueFilters,
  LeaguePost,
  LeagueScheduleImportResult,
  LeagueScheduleItem,
  LeagueSeason,
  LeagueStanding,
  LeagueTeamApplication,
} from '@/entities/league/model'
import {apiList, apiRequest} from '@/shared/api/client'
import {ensureSourceMeta} from '@/shared/api/ensureSourceMeta'

function asCount(value: unknown): number {
  const parsed = typeof value === 'string' ? Number(value) : value
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : 0
}

function normalizeLeague(league: League): League {
  return ensureSourceMeta({
    ...league,
    integrationStatus: league.integrationStatus ?? 'synced',
  })
}

/**
 * @spec SPEC-FR-7.1.1 - Список лиг
 * HOCFRONT-34A - краткие фильтры каталога (поиск, регион, уровень, набор)
 */
export async function fetchLeagues(filters: LeagueFilters = {}): Promise<League[]> {
  const params = new URLSearchParams()
  if (filters.query) params.set('q', filters.query)
  if (filters.region) params.set('region', filters.region)
  if (filters.level) params.set('level', filters.level)
  if (filters.recruitingStatus) params.set('recruitingStatus', filters.recruitingStatus)

  const query = params.toString()
  const leagues = await apiList<League>(`/leagues${query ? `?${query}` : ''}`, 'items')
  return leagues.map(normalizeLeague)
}

/**
 * @spec SPEC-FR-7.1.2 - Карточка лиги
 */
export async function fetchLeague(leagueId: string): Promise<League> {
  return normalizeLeague(await apiRequest<League>(`/leagues/${leagueId}`))
}

/**
 * @spec SPEC-FR-7.2.1 - Таблица лиги
 */
export function fetchLeagueStandings(leagueId: string): Promise<LeagueStanding[]> {
  return apiList<LeagueStanding>(`/leagues/${leagueId}/standings`, 'items')
}

/**
 * @spec SPEC-FR-7.2.1 - Расписание лиги
 */
export function fetchLeagueSchedule(leagueId: string): Promise<LeagueScheduleItem[]> {
  return apiList<LeagueScheduleItem>(`/leagues/${leagueId}/schedule`, 'items')
}

/** @spec SPEC-FR-24.5.3 - Обновить партнёрский профиль лиги */
export async function updateLeaguePartnerProfile(
  leagueId: string,
  patch: Partial<League>,
): Promise<League> {
  return normalizeLeague(
    await apiRequest<League>(`/leagues/${leagueId}/profile`, {method: 'PATCH', body: patch}),
  )
}

/** @spec SPEC-FR-24.5.4 - Сезоны лиги */
export function fetchLeagueSeasons(leagueId: string): Promise<LeagueSeason[]> {
  return apiList<LeagueSeason>(`/leagues/${leagueId}/seasons`, 'items')
}

/** @spec SPEC-FR-24.5.4 - Дивизионы сезона */
export function fetchLeagueDivisions(
  leagueId: string,
  seasonId?: string,
): Promise<LeagueDivision[]> {
  const query = seasonId ? `?seasonId=${seasonId}` : ''
  return apiList<LeagueDivision>(`/leagues/${leagueId}/divisions${query}`, 'items')
}

/** @spec SPEC-FR-24.5.4 - Заявки команд */
export function fetchLeagueApplications(leagueId: string): Promise<LeagueTeamApplication[]> {
  return apiList<LeagueTeamApplication>(`/leagues/${leagueId}/applications`, 'items')
}

/** @spec SPEC-FR-24.5.4 - Заявка команды капитана */
export function fetchTeamLeagueApplication(
  leagueId: string,
  teamId: string,
): Promise<LeagueTeamApplication[]> {
  return apiList<LeagueTeamApplication>(
    `/leagues/${leagueId}/applications?teamId=${teamId}`,
    'items',
  )
}

/** @spec SPEC-FR-24.5.4 - Подать заявку в лигу */
export function submitLeagueApplication(
  leagueId: string,
  payload: LeagueApplicationPayload,
): Promise<LeagueTeamApplication> {
  return apiRequest<LeagueTeamApplication>(`/leagues/${leagueId}/applications`, {
    method: 'POST',
    body: payload,
  })
}

/** @spec SPEC-FR-24.5.4 - Решение по заявке */
export function reviewLeagueApplication(
  leagueId: string,
  applicationId: string,
  patch: Pick<LeagueTeamApplication, 'status' | 'reviewComment'>,
): Promise<LeagueTeamApplication> {
  return apiRequest<LeagueTeamApplication>(`/leagues/${leagueId}/applications/${applicationId}`, {
    method: 'PATCH',
    body: patch,
  })
}

/** @spec SPEC-FR-24.5.6 - Публикации лиги */
export function fetchLeaguePosts(leagueId: string): Promise<LeaguePost[]> {
  return apiList<LeaguePost>(`/leagues/${leagueId}/posts`, 'items')
}

/** @spec SPEC-FR-24.5.6 - Создать публикацию */
export function createLeaguePost(
  leagueId: string,
  payload: Pick<LeaguePost, 'title' | 'body' | 'pinned'>,
): Promise<LeaguePost> {
  return apiRequest<LeaguePost>(`/leagues/${leagueId}/posts`, {method: 'POST', body: payload})
}

/** @spec SPEC-FR-24.5.7 - Аналитика лиги */
export async function fetchLeagueAnalytics(leagueId: string): Promise<LeagueAnalytics> {
  const analytics = await apiRequest<LeagueAnalytics>(`/leagues/${leagueId}/analytics`)
  return {
    ...analytics,
    profileViews: asCount(analytics.profileViews),
    applicationsTotal: asCount(analytics.applicationsTotal),
    applicationsPending: asCount(analytics.applicationsPending),
    applicationsApproved: asCount(analytics.applicationsApproved),
    conversionRate: asCount(analytics.conversionRate),
  }
}

/** @spec SPEC-FR-24.5.5 - Добавить матч */
export function createLeagueScheduleItem(
  leagueId: string,
  payload: Omit<LeagueScheduleItem, 'id' | 'leagueId'>,
): Promise<LeagueScheduleItem> {
  return apiRequest<LeagueScheduleItem>(`/leagues/${leagueId}/schedule`, {
    method: 'POST',
    body: payload,
  })
}

/** @spec SPEC-FR-24.5.5 - Обновить матч / счёт */
export function updateLeagueScheduleItem(
  leagueId: string,
  scheduleId: string,
  patch: Partial<LeagueScheduleItem>,
): Promise<LeagueScheduleItem> {
  return apiRequest<LeagueScheduleItem>(`/leagues/${leagueId}/schedule/${scheduleId}`, {
    method: 'PATCH',
    body: patch,
  })
}

/** @spec SPEC-FR-24.5.5 - Обновить строку таблицы */
export function updateLeagueStanding(
  leagueId: string,
  standing: LeagueStanding,
): Promise<LeagueStanding> {
  return apiRequest<LeagueStanding>(`/leagues/${leagueId}/standings`, {
    method: 'PATCH',
    body: standing,
  })
}

/** @spec SPEC-FR-24.5.5 - Импорт расписания CSV */
export function importLeagueSchedule(
  leagueId: string,
  csvText?: string,
): Promise<LeagueScheduleImportResult> {
  return apiRequest<LeagueScheduleImportResult>(`/leagues/${leagueId}/schedule-import`, {
    method: 'POST',
    body: {csvText},
  })
}
