import type { Treatment } from './treatment.js'

export interface ParticipantSummary {
  id: string
  game: number
  ready: boolean
  action: number
  informed: boolean
  joined: boolean
  step: number
  payment: number
}

export interface SessionSummary {
  token: string
  state: string
  treatment: Treatment
  practice: boolean
  period: number
  stage: number
  quality: string
  participants: ParticipantSummary[]
  games: GameSummary[]
}

export interface SurveySummary {
  id: string
  answers: string[]
}

export interface GameSummary {
  id: number
  payVec: number[]
  withdrawCounts: number[]
}
