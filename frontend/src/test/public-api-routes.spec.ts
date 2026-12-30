import {describe, expect, it} from 'vitest'

import {readApiList} from '@/shared/api/client'
import {isPublicApiRoute} from '@/shared/api/publicApiRoutes'

describe('Public API routes', () => {
  it('узнаёт маршруты из OpenAPI вместе с query', () => {
    expect(isPublicApiRoute('GET', '/teams?q=spartak')).toBe(true)
    expect(isPublicApiRoute('GET', '/teams/team-1/roster')).toBe(true)
    expect(isPublicApiRoute('GET', '/players/favorites')).toBe(true)
    expect(isPublicApiRoute('POST', '/auth/login')).toBe(true)
    expect(isPublicApiRoute('PUT', '/profile')).toBe(true)
    expect(isPublicApiRoute('GET', '/session')).toBe(true)
    expect(isPublicApiRoute('GET', '/messenger/chats')).toBe(true)
    expect(isPublicApiRoute('GET', '/profile/favorites')).toBe(true)
    expect(isPublicApiRoute('POST', '/checkout-intents')).toBe(true)
    expect(isPublicApiRoute('GET', '/players/user-1/karma')).toBe(true)
    expect(isPublicApiRoute('GET', '/notifications')).toBe(true)
    expect(isPublicApiRoute('POST', '/admin/arenas')).toBe(true)
  })

  it('направляет Ice Radar в backend и оставляет неизвестные пути на mock', () => {
    expect(isPublicApiRoute('GET', '/radar/recommendations')).toBe(true)
    expect(isPublicApiRoute('PATCH', '/radar/recommendations/rec-1')).toBe(true)
    expect(isPublicApiRoute('POST', '/teams/team-1')).toBe(false)
  })

  it('читает и массив mock, и обёртку Public API', () => {
    expect(readApiList([{id: '1'}], 'items')).toEqual([{id: '1'}])
    expect(readApiList({items: [{id: '2'}], total: '1'}, 'items')).toEqual([{id: '2'}])
    expect(readApiList({players: [{userId: 'u'}]}, 'players')).toEqual([{userId: 'u'}])
    expect(readApiList({}, 'items')).toEqual([])
  })
})
