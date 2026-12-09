import type {GameEvent} from '@/entities/event/model'

/** Списки Public API могут не прислать пустые массивы состава. */
export function normalizeGameEvent(event: GameEvent): GameEvent {
  return {
    ...event,
    participation: event.participation ?? [],
    requiredSlots: event.requiredSlots ?? [],
  }
}
