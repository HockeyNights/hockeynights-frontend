/**
 * Контракты публичного API ProfileService (OpenAPI HockeyNights).
 */

/** protobuf enum PlayerPosition */
export const ApiPlayerPosition = {
  UNSPECIFIED: 0,
  FORWARD: 1,
  DEFENSE: 2,
  GOALIE: 3,
} as const

export type ApiPlayerPositionValue = (typeof ApiPlayerPosition)[keyof typeof ApiPlayerPosition]

/** protobuf enum StickGrip */
export const ApiStickGrip = {
  UNSPECIFIED: 0,
  LEFT: 1,
  RIGHT: 2,
} as const

export type ApiStickGripValue = (typeof ApiStickGrip)[keyof typeof ApiStickGrip]

/** Ответ gateway кодирует enum именем (protojson), в запросе допустимы числа */
export type ApiPlayerPositionName =
  'POSITION_UNSPECIFIED' | 'POSITION_FORWARD' | 'POSITION_DEFENDER' | 'POSITION_GOALIE'

export type ApiStickGripName = 'GRIP_UNSPECIFIED' | 'GRIP_LEFT' | 'GRIP_RIGHT'

/** Поля профиля сверх базовых. PUT перезаписывает их целиком */
export interface ApiProfileDetails {
  district?: string
  metro?: string
  bio?: string
  contacts?: {
    phone?: string
    email?: string
    telegram?: string
    maxMessenger?: string
  } | null
  availability?: string[]
  achievements?: string[]
}

export interface ApiProfile extends ApiProfileDetails {
  userId: string
  firstName?: string
  lastName?: string
  middleName?: string
  birthDate?: string
  city?: string
  heightCm?: number
  weightKg?: number
  position?: ApiPlayerPositionValue | ApiPlayerPositionName
  grip?: ApiStickGripValue | ApiStickGripName
  level?: string
  skillIndex?: number
  avatarUrl?: string
  createdAt?: string
  updatedAt?: string
}

export interface ApiCreateProfileRequest {
  firstName?: string
  lastName?: string
  middleName?: string
  birthDate?: string
  city?: string
  heightCm?: number
  weightKg?: number
  position?: ApiPlayerPositionValue
  grip?: ApiStickGripValue
  level?: string
  skillIndex?: number
}

export type ApiUpdateProfileRequest = ApiCreateProfileRequest & ApiProfileDetails

export interface ApiRequestAvatarUploadResponse {
  uploadUrl: string
  key: string
  expiresAt: string
}

export interface ApiSetAvatarRequest {
  key: string
}
