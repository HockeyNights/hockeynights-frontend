/**
 * SPEC-FR-6.1.1, SPEC-FR-6.1.2, SPEC-FR-6.2.1, SPEC-FR-6.3.1
 * HOCFRONT-32 — listings + cabinet
 */

import type {
  Arena,
  ArenaFilters,
  CreateIceListingPayload,
  CreateIceSlotPayload,
  IceListing,
  IceSlot,
  UpdateArenaPayload,
  UpdateIceListingPayload,
  UpdateIceSlotPayload,
} from '@/entities/arena/model'
import {apiList, apiRequest} from '@/shared/api/client'
import {ensureSourceMeta} from '@/shared/api/ensureSourceMeta'

/**
 * @spec SPEC-FR-6.1.1 - Список арен
 * @spec SPEC-FR-6.1.2 - Фильтрация
 */
function normalizeArena(arena: Arena): Arena {
  return ensureSourceMeta({
    ...arena,
    amenities: arena.amenities ?? [],
    bookingMode: arena.bookingMode ?? 'external_portal',
    latitude: arena.latitude ?? 0,
    longitude: arena.longitude ?? 0,
  })
}

function normalizeListing(listing: IceListing & {priceRub?: number | string}): IceListing {
  const price = listing.priceRub
  const priceRub = typeof price === 'string' ? Number(price) : price
  return {...listing, priceRub: Number.isFinite(priceRub) ? priceRub : undefined}
}

export async function fetchArenas(filters: ArenaFilters = {}): Promise<Arena[]> {
  const params = new URLSearchParams()
  if (filters.query) params.set('q', filters.query)
  if (filters.cityRegion) params.set('cityRegion', filters.cityRegion)
  if (filters.district) params.set('district', filters.district)
  if (filters.metro) params.set('metro', filters.metro)
  if (filters.amenity) params.set('amenity', filters.amenity)
  if (filters.hasFreeSlots) params.set('hasFreeSlots', 'true')
  if (filters.bookingMode) params.set('bookingMode', filters.bookingMode)

  const query = params.toString()
  const arenas = await apiList<Arena>(`/arenas${query ? `?${query}` : ''}`, 'items')
  return arenas.map(normalizeArena)
}

/**
 * @spec SPEC-FR-6.2.1 - Карточка арены
 */
export async function fetchArena(arenaId: string): Promise<Arena> {
  return normalizeArena(await apiRequest<Arena>(`/arenas/${arenaId}`))
}

/**
 * @spec SPEC-FR-6.3.1 - Слоты льда арены
 */
export async function fetchArenaSlots(arenaId: string): Promise<IceSlot[]> {
  const slots = await apiList<IceSlot>(`/arenas/${arenaId}/slots`, 'items')
  return slots.map((slot) => ensureSourceMeta(slot))
}

/** HOCFRONT-32B — публичные объявления арены */
export async function fetchArenaListings(
  arenaId: string,
  options?: {publicOnly?: boolean},
): Promise<IceListing[]> {
  const params = new URLSearchParams()
  if (options?.publicOnly) params.set('publicOnly', 'true')
  const query = params.toString()
  const listings = await apiList<IceListing>(
    `/arenas/${arenaId}/listings${query ? `?${query}` : ''}`,
    'items',
  )
  return listings.map(normalizeListing)
}

/** HOCFRONT-32D — правка профиля арены из кабинета */
export async function updateArena(arenaId: string, payload: UpdateArenaPayload): Promise<Arena> {
  return normalizeArena(
    await apiRequest<Arena>(`/arenas/${arenaId}`, {method: 'PATCH', body: payload}),
  )
}

/** HOCFRONT-32E — опубликованные объявления (каталог) */
export async function fetchPublishedIceListings(): Promise<IceListing[]> {
  const listings = await apiList<IceListing>('/ice-listings?status=published', 'items')
  return listings.map(normalizeListing)
}

/** HOCFRONT-32E — создать объявление */
export async function createIceListing(payload: CreateIceListingPayload): Promise<IceListing> {
  return normalizeListing(
    await apiRequest<IceListing>('/ice-listings', {method: 'POST', body: payload}),
  )
}

/** HOCFRONT-32E — обновить / опубликовать объявление */
export async function updateIceListing(
  listingId: string,
  payload: UpdateIceListingPayload,
): Promise<IceListing> {
  return normalizeListing(
    await apiRequest<IceListing>(`/ice-listings/${listingId}`, {method: 'PATCH', body: payload}),
  )
}

/** HOCFRONT-32 — создать слот расписания */
export async function createIceSlot(payload: CreateIceSlotPayload): Promise<IceSlot> {
  return ensureSourceMeta(await apiRequest<IceSlot>('/ice-slots', {method: 'POST', body: payload}))
}

/** HOCFRONT-32 — обновить слот расписания */
export async function updateIceSlot(
  slotId: string,
  payload: UpdateIceSlotPayload,
): Promise<IceSlot> {
  return ensureSourceMeta(
    await apiRequest<IceSlot>(`/ice-slots/${slotId}`, {method: 'PATCH', body: payload}),
  )
}
