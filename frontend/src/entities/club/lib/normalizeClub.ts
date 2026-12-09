import type {Club, ClubSquad} from '@/entities/club/model'

type ApiSquad = ClubSquad & {linkedTeamId?: string}

type ApiClub = Omit<Club, 'squads' | 'teamIds' | 'staff'> & {
  squads?: ApiSquad[]
  teamIds?: string[]
  staff?: Club['staff']
}

/** OpenAPI называет связь сквада `linkedTeamId`, UI — `teamId`. */
export function normalizeClub(club: ApiClub): Club {
  return {
    ...club,
    teamIds: club.teamIds ?? [],
    staff: club.staff ?? [],
    squads: (club.squads ?? []).map((squad) => ({
      ...squad,
      teamId: squad.teamId ?? squad.linkedTeamId,
    })),
  }
}
