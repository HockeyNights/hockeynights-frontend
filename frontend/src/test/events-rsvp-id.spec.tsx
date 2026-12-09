/**
 * RSVP на странице событий берёт id настоящей игры, а не демо-константу.
 */

import {screen, waitFor} from '@testing-library/react'
import {http, HttpResponse} from 'msw'
import {beforeEach, describe, expect, it} from 'vitest'

import {EventsPage} from '@/pages/EventsPage'
import {clearTestStorage} from '@/test/clearTestStorage'
import {server} from '@/test/msw-server'
import {renderWithProviders} from '@/test/render'

const GAME_ID = '01a1846e-148b-7481-a5f0-c144668e48ac'

function game(hasTeamRsvp: boolean) {
  return {
    id: GAME_ID,
    type: 'game',
    title: 'Игра команды',
    startsAt: new Date(Date.now() + 86_400_000).toISOString(),
    endsAt: new Date(Date.now() + 90_000_000).toISOString(),
    arenaId: 'arena-1',
    requiredSlots: [],
    participation: [],
    hasTeamRsvp,
  }
}

function serveEvents(items: unknown[]): string[] {
  const requested: string[] = []
  server.use(
    http.get('*/mock-api/v1/events', () => HttpResponse.json({items})),
    http.get('*/mock-api/v1/events/:eventId/rsvp', ({params}) => {
      requested.push(String(params.eventId))
      return HttpResponse.json({message: 'not found'}, {status: 404})
    }),
  )
  return requested
}

describe('Events page RSVP id', () => {
  beforeEach(() => {
    clearTestStorage()
  })

  it('запрашивает RSVP по id ближайшей игры', async () => {
    const requested = serveEvents([game(true)])

    renderWithProviders(<EventsPage />)

    await waitFor(() => expect(requested).toContain(GAME_ID))
    expect(requested).not.toContain('event-league-sat')
  })

  it('без игры с RSVP не показывает колонку и не шлёт запрос', async () => {
    const requested = serveEvents([game(false)])

    renderWithProviders(<EventsPage />)

    await screen.findByTestId('events-page-panel-nearest-game')
    await waitFor(() => expect(screen.queryByRole('progressbar')).not.toBeInTheDocument())
    expect(screen.queryByTestId('events-page-panel-league-rsvp')).not.toBeInTheDocument()
    expect(requested).toEqual([])
  })
})
