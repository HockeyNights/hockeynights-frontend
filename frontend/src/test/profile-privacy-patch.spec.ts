import {http, HttpResponse} from 'msw'
import {describe, expect, it} from 'vitest'

import {updatePrivacySettings} from '@/entities/profile/api/profileApi'
import {server} from '@/test/msw-server'

describe('updatePrivacySettings', () => {
  it('не отправляет серверное время согласия', async () => {
    let sent: unknown
    server.use(
      http.patch('*/mock-api/v1/profile/privacy', async ({request}) => {
        sent = await request.json()
        return HttpResponse.json({})
      }),
    )

    await updatePrivacySettings({
      profileVisibility: 'public',
      personalDataProcessingConsent: true,
      personalDataConsentAt: '2026-12-09T10:00:00Z',
    })

    expect(sent).toEqual({profileVisibility: 'public', personalDataProcessingConsent: true})
  })
})
