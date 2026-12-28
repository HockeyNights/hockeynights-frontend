import {authApiRequest, readApiList} from '@/shared/api/client'
import type {UserRole} from '@/shared/types/common'
import type {PartnerMembership} from '@/shared/types/user'

interface OwnedShop {
  id: string
  name: string
}

interface RosterEntry {
  userId: string
  teamRole?: string
  rosterStatus: string
}

export interface BackendAccess {
  roles: UserRole[]
  memberships: PartnerMembership[]
}

export function buildBackendAccess(teamRoles: string[], shops: OwnedShop[]): BackendAccess {
  const roles: UserRole[] = []
  const coach = teamRoles.includes('coach')
  const captain = teamRoles.includes('captain')
  const owner = teamRoles.includes('owner')
  const admin = teamRoles.includes('team_admin')
  const player = teamRoles.includes('player') || captain || !coach
  if (player) roles.push('player')
  if (coach) roles.push('coach')
  if (captain) roles.push('captain')
  if (owner) roles.push('team_owner')
  if (admin) roles.push('team_admin')
  return {
    roles,
    memberships: shops.map((shop) => ({
      kind: 'shop',
      entityId: shop.id,
      entityName: shop.name,
    })),
  }
}

async function fetchTeamRoles(userId: string): Promise<string[]> {
  const ids = new Set<string>()
  for (let offset = 0; ; offset += 100) {
    const page = await authApiRequest<{items?: Array<{id: string}>}>(
      `/teams?playerId=${encodeURIComponent(userId)}&limit=100&offset=${offset}`,
    )
    const teams = page.items ?? []
    const previousSize = ids.size
    teams.forEach((team) => ids.add(team.id))
    if (teams.length < 100 || ids.size === previousSize) break
  }
  const rosters = await Promise.allSettled(
    [...ids].map((id) =>
      authApiRequest<RosterEntry[] | Record<string, unknown>>(`/teams/${id}/roster`),
    ),
  )
  return rosters.flatMap((result) =>
    result.status === 'fulfilled'
      ? readApiList<RosterEntry>(result.value, 'members')
          .filter(
            (member) =>
              member.userId === userId && ['active', 'bench'].includes(member.rosterStatus),
          )
          .flatMap((member) => (member.teamRole ? [member.teamRole] : []))
      : [],
  )
}

export async function fetchBackendAccess(userId: string): Promise<BackendAccess> {
  const [teams, shops] = await Promise.allSettled([
    fetchTeamRoles(userId),
    authApiRequest<{shops: OwnedShop[]}>('/shops/mine'),
  ])
  return buildBackendAccess(
    teams.status === 'fulfilled' ? teams.value : [],
    shops.status === 'fulfilled' ? (shops.value.shops ?? []) : [],
  )
}
