import { existsSync, mkdirSync, openSync, writeSync } from 'node:fs'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { Session } from './session.js'
import { mean } from '../shared/math.js'
import type { Participant } from './participant.js'
import { bonus } from '../shared/parameters.js'

export async function writeAtomic(dir: string, name: string, contents: string): Promise<string> {
  await mkdir(dir, { recursive: true })
  const target = join(dir, name)
  const tmp = `${target}.tmp`
  await writeFile(tmp, contents, 'utf8')
  await rename(tmp, target)
  return target
}

export async function writeJson(dir: string, name: string, data: unknown): Promise<string> {
  return writeAtomic(dir, name, `${JSON.stringify(data, null, 2)}\n`)
}

export type Row = Record<string, string | number | boolean | null | undefined>

function csvField(value: Row[string]): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : ''
  if (typeof value === 'boolean') return value ? '1' : '0'
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

class CsvWriter {
  readonly fd: number
  readonly columns: readonly string[]
  readonly session: Session
  constructor(session: Session, fileName: string, columns: readonly string[]) {
    this.session = session
    const path = join(session.dataDir, fileName)
    mkdirSync(dirname(path), { recursive: true })
    const fresh = !existsSync(path)
    this.fd = openSync(path, 'a')
    this.columns = columns
    if (fresh) writeSync(this.fd, `${columns.join(',')}\r\n`)
  }
  append(row: Row): void {
    writeSync(this.fd, `${this.columns.map(c => csvField(row[c])).join(',')}\r\n`)
  }
}

export class DecisionWriter extends CsvWriter {
  constructor(session: Session) {
    const fileName = `${session.dateString}-decisions.csv`
    const columns = ['date', 'period', 'quality', 'game', 'id', 'informed', 'action', 'payoff', 'pay1', 'pay2', 'pay3']
    super(session, fileName, columns)
  }
  write(): void {
    this.session.participants.forEach(participant => {
      const game = this.session.games[participant.game]
      const row = {
        date: this.session.dateString,
        period: this.session.period,
        quality: this.session.quality,
        game: participant.game,
        id: participant.id,
        informed: participant.informed,
        action: participant.action,
        payoff: game.payVec[participant.action - 1],
        pay1: game.payVec[0],
        pay2: game.payVec[1],
        pay3: game.payVec[2],
      }
      this.append(row)
    })
  }
}

export class TreatmentWriter extends CsvWriter {
  constructor(session: Session) {
    const fileName = `${session.dateString}-treatment.csv`
    const columns = ['date', 'treatment', 'pi', 'theta', 'lambda', 'RH', 'D', 'RL']
    super(session, fileName, columns)
  }
  write(): void {
    const treatment = this.session.treatment
    const row = {
      date: this.session.dateString,
      treatment: treatment.id,
      pi: treatment.pi,
      theta: treatment.theta,
      lambda: treatment.lambda,
      RH: treatment.RH,
      D: treatment.D,
      RL: treatment.RL,
    }
    this.append(row)
  }
}

export class PaymentWriter extends CsvWriter {
  constructor(session: Session) {
    const fileName = `${session.dateString}-payment.csv`
    const columns = ['date', 'id', 'payment']
    super(session, fileName, columns)
  }
  write(): void {
    this.session.participants.forEach(participant => {
      participant.payment = Math.ceil(bonus + mean(participant.payoffHistory))
      const row = {
        date: this.session.dateString,
        id: participant.id,
        payment: participant.payment.toFixed(2),
      }
      this.append(row)
    })
  }
}

export class SurveyWriter extends CsvWriter {
  constructor(session: Session) {
    const fileName = `${session.dateString}-survey.csv`
    const columns = ['id', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9', 'Q10']
    super(session, fileName, columns)
  }
  write(participant: Participant): void {
    const row = {
      id: participant.id,
      Q1: participant.survey[0],
      Q2: participant.survey[1],
      Q3: participant.survey[2],
      Q4: participant.survey[3],
      Q5: participant.survey[4],
      Q6: participant.survey[5],
      Q7: participant.survey[6],
      Q8: participant.survey[7],
      Q9: participant.survey[8],
      Q10: participant.survey[9],
    }
    this.append(row)
  }
}
