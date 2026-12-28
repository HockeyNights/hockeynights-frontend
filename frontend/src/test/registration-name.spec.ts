import {describe, expect, it} from 'vitest'

import {mapHockeyToApiProfile} from '@/entities/profile/lib/profileMappers'
import {registrationNameToProfileName} from '@/features/auth/lib/registrationValidation'

describe('registration name', () => {
  it('keeps name parts consistent with the profile form and API', () => {
    const fullName = registrationNameToProfileName('  Анна Петрова Сергеевна  ')
    expect(fullName).toBe('Петрова Анна Сергеевна')
    expect(mapHockeyToApiProfile({fullName})).toMatchObject({
      firstName: 'Анна',
      lastName: 'Петрова',
      middleName: 'Сергеевна',
    })
  })

  it('keeps a single name available for profile completion', () => {
    expect(registrationNameToProfileName('Анна')).toBe('Анна')
    expect(mapHockeyToApiProfile({fullName: 'Анна'}).lastName).toBeUndefined()
  })
})
