import express from 'express'
import { type Express } from 'express'
import { makeServer } from './server.js'
import { type IOServer } from './server.js'
import { Participant } from './participant.js'
import { range, shuffle } from '../shared/math.js'
import { once } from 'node:events'
import type { SessionSummary, SurveySummary } from '../shared/summary.js'
import { treatment1, treatments } from '../shared/treatment.js'
import { Game } from './game.js'
import { gameCount, maxPeriod, maxPracticePeriod, participantCount, playerCount } from '../shared/parameters.js'
import { getPayVec } from '../shared/payoff.js'
import { getDateString } from './dateString.js'
import { DecisionWriter, PaymentWriter, SurveyWriter, TreatmentWriter } from './writer.js'

export class Session {
  token = `${Math.random()}`
  dataDir: string
  dateString: string
  treatmentWriter: TreatmentWriter
  decisionWriter: DecisionWriter
  paymentWriter: PaymentWriter
  surveyWriter: SurveyWriter
  app: Express
  io: IOServer
  treatment = treatment1
  participants = new Map<string, Participant>()
  games: Game[] = []
  state = 'instructions'
  practice = true
  period = 1
  stage = 1
  quality: 'high' | 'low' = 'low'

  constructor(dataDir: string) {
    this.dataDir = dataDir
    this.dateString = getDateString()
    this.treatmentWriter = new TreatmentWriter(this)
    this.decisionWriter = new DecisionWriter(this)
    this.paymentWriter = new PaymentWriter(this)
    this.surveyWriter = new SurveyWriter(this)
    this.app = express()
    this.io = makeServer(this.app)
    range(1, participantCount).forEach(i => new Participant(this, `${i}`))
    range(gameCount).forEach(_ => new Game(this))
    this.setupIo()
    setInterval(() => this.update(), 100)
  }

  setupIo(): void {
    this.io.on('connection', socket => {
      socket.on('join', (id: string) => {
        const participant = this.participants.get(id)
        if (participant == null) {
          socket.emit('invalid id')
          return
        }
        if (participant.socket != null) {
          participant.socket.emit('disconnected')
          participant.socket.disconnect()
        }
        participant.socket = socket
        socket.emit('joined', id)
      })
      socket.on('treatment', (id: number) => {
        this.treatment = treatments[id - 1]
      })
      socket.on('instructions', _ => {
        this.state = 'instructions'
      })
      socket.on('beginQuiz', _ => {
        this.state = 'quiz'
        this.treatmentWriter.write()
      })
      socket.on('beginPractice', _ => {
        this.setupGames()
        this.practice = true
        this.state = 'game'
        this.participants.forEach(p => {
          p.step = 1
        })
      })
      socket.on('beginGame', _ => {
        this.setupGames()
        this.practice = false
        this.state = 'game'
        this.treatmentWriter.write()
        this.participants.forEach(p => {
          p.step = 1
        })
      })
      socket.on('quizComplete', (id: string) => {
        const participant = this.participants.get(id)
        if (participant == null) return
        participant.ready = true
      })
      socket.on('withdraw', (id: string) => {
        const participant = this.participants.get(id)
        if (participant == null) return
        participant.action = this.stage
        participant.ready = true
        participant.step = this.stage + 1
      })
      socket.on('hold', (id: string) => {
        const participant = this.participants.get(id)
        if (participant == null) return
        participant.ready = true
        participant.step = this.stage + 1
      })
      socket.on('continue', (id: string) => {
        const participant = this.participants.get(id)
        if (participant == null) return
        participant.ready = true
        participant.step = this.stage + 1
      })
      socket.on('survey', (survey: SurveySummary) => {
        const participant = this.participants.get(survey.id)
        if (participant == null) return
        participant.survey = survey.answers
        participant.ready = true
        this.surveyWriter.write(participant)
      })
      socket.on('step', (id: string) => {
        const participant = this.participants.get(id)
        if (participant == null) return
        participant.step += 1
      })
    })
  }

  setupGames(): void {
    this.setQuality()
    this.period = 1
    this.stage = 1
    const participants = shuffle([...this.participants.values()])
    const games = [...this.games.values()]
    for (const game of games) {
      game.players = []
      for (const _ of range(playerCount)) {
        const player = participants.pop()
        if (player == null) return
        game.players.push(player)
      }
    }
    games.forEach(game => game.setup())
  }

  update(): void {
    const summary = this.summarize()
    this.io.emit('summary', summary)
    const participants = shuffle([...this.participants.values()])
    const ready = participants.every(p => p.ready)
    if (ready) this.advanceStage()
  }

  setQuality(): void {
    const theta = this.treatment.theta
    const rand = Math.random()
    this.quality = rand < theta ? 'high' : 'low'
  }

  advanceStage(): void {
    this.games.forEach(game => {
      game.withdrawCounts = game.getWithdrawCounts()
      game.payVec = getPayVec(this.treatment, this.quality, game.withdrawCounts)
    })
    this.stage += 1
    this.participants.forEach(p => {
      p.ready = false
    })
    if (this.stage > 3) {
      this.advancePeriod()
      return
    }
  }

  advancePeriod(): void {
    if (!this.practice) {
      this.decisionWriter.write()
      this.savePayoffs()
    }
    this.stage = 1
    if (this.practice && this.period >= maxPracticePeriod) {
      this.state = 'practiceComplete'
      this.stage = 3
      return
    }
    if (!this.practice && this.period >= maxPeriod) {
      this.state = 'survey'
      this.stage = 3
      this.paymentWriter.write()
      return
    }
    this.period += 1
    this.setQuality()
    this.participants.forEach(p => {
      p.ready = false
      p.action = 3
      p.step = 1
    })
  }

  savePayoffs(): void {
    this.participants.forEach(participant => {
      const game = this.games[participant.game]
      const payoff = game.payVec[participant.action - 1]
      participant.payoffHistory.push(payoff)
    })
  }

  summarize(): SessionSummary {
    const participants = [...this.participants.values()]
    return {
      token: this.token,
      state: this.state,
      treatment: this.treatment,
      practice: this.practice,
      period: this.period,
      stage: this.stage,
      quality: this.quality,
      participants: participants.map(p => p.summarize()),
      games: this.games.map(game => game.summarize()),
    }
  }

  async listen(port: number): Promise<void> {
    const server = this.io.httpServer
    server.listen(port)
    await once(server, 'listening')
  }
}
