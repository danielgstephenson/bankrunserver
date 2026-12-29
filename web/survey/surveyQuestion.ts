import type { SessionSummary } from '../../shared/summary.js'
import { el } from '../builder.js'
import type { Survey } from './survey.js'

export class SurveyQuestion {
  survey: Survey
  div: HTMLDivElement
  id: number

  constructor(survey: Survey, id: number) {
    this.survey = survey
    this.id = id
    this.div = el(this.survey.div, 'div', { id: `surveyQuestion${this.id}`, className: 'questionDiv' })
    this.survey.questions.push(this)
  }

  update(_summary: SessionSummary): void {
    const visible = this.survey.questionId === this.id
    this.div.style.display = visible ? 'flex' : 'none'
  }
}
