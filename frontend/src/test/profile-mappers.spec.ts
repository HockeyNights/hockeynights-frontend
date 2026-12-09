import {describe, expect, it} from 'vitest'

import {mapApiProfileToHockey, mapHockeyToApiProfile} from '@/entities/profile/lib/profileMappers'

describe('profileMappers', () => {
  it('читает enum, которые gateway отдаёт именами', () => {
    const profile = mapApiProfileToHockey({
      userId: 'u1',
      grip: 'GRIP_RIGHT',
      position: 'POSITION_DEFENDER',
    })

    expect(profile.stickHand).toBe('right')
    expect(profile.position).toBe('defense')
  })

  it('не теряет поля профиля и порядок ФИО при повторном сохранении', () => {
    const details = {
      district: 'Север',
      metro: 'Сокол',
      bio: 'Играю по выходным',
      contacts: {telegram: '@player'},
      availability: ['Сб'],
      achievements: ['MVP'],
    }
    const body = mapHockeyToApiProfile(
      mapApiProfileToHockey({userId: 'u1', firstName: 'Алексей', lastName: 'Иванов', ...details}),
    )

    expect(body).toMatchObject({firstName: 'Алексей', lastName: 'Иванов', ...details})
  })

  it('пустые контакты из ответа не превращает в объект', () => {
    const profile = mapApiProfileToHockey({userId: 'u1', contacts: {phone: '', email: ''}})

    expect(profile.contacts).toBeUndefined()
  })
})
