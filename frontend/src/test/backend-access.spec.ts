import {describe, expect, it} from 'vitest'

import {buildBackendAccess} from '@/entities/auth/lib/fetchBackendAccess'
import {resolveTeamPermissions} from '@/features/access/lib/teamAccess'

describe('backend access', () => {
  it('keeps a coach-only account separate from a player', () => {
    expect(buildBackendAccess(['coach'], []).roles).toEqual(['coach'])
  })

  it('includes the player role and owned shop for a shop owner', () => {
    expect(buildBackendAccess(['player'], [{id: 'shop', name: 'Shop'}])).toEqual({
      roles: ['player'],
      memberships: [{kind: 'shop', entityId: 'shop', entityName: 'Shop'}],
    })
  })

  it('limits team management to the matching team role', () => {
    const roles = buildBackendAccess(['owner', 'team_admin'], []).roles
    expect(resolveTeamPermissions(roles, 'owner').canManageRoles).toBe(true)
    expect(resolveTeamPermissions(roles, 'team_admin').canManageRoles).toBe(true)
    expect(resolveTeamPermissions(roles, 'player').canManageRoles).toBe(false)
  })

  it('preserves multiple team roles without duplicates', () => {
    expect(buildBackendAccess(['coach', 'coach', 'player', 'captain'], []).roles).toEqual([
      'player',
      'coach',
      'captain',
    ])
  })
})
