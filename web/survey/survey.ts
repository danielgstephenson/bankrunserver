import type { SessionSummary, SurveySummary } from '../../shared/summary.js'
import { el } from '../builder.js'
import type { Client } from '../client.js'
import { SurveyComplete } from './questions/surveyComplete.js'
import { SurveyIntro } from './questions/surveyIntro.js'
import { SurveyQuestion1 } from './questions/surveyQuestion1.js'
import { SurveyQuestion10 } from './questions/surveyQuestion10.js'
import { SurveyQuestion2 } from './questions/surveyQuestion2.js'
import { SurveyQuestion3 } from './questions/surveyQuestion3.js'
import { SurveyQuestion4 } from './questions/surveyQuestion4.js'
import { SurveyQuestion5 } from './questions/surveyQuestion5.js'
import { SurveyQuestion6 } from './questions/surveyQuestion6.js'
import { SurveyQuestion7 } from './questions/surveyQuestion7.js'
import { SurveyQuestion8 } from './questions/surveyQuestion8.js'
import { SurveyQuestion9 } from './questions/surveyQuestion9.js'
import { SurveyQuestion } from './surveyQuestion.js'

export class Survey {
  client: Client
  div: HTMLDivElement
  questionId = 0
  questions: SurveyQuestion[] = []
  answers: string[] = []

  constructor(client: Client) {
    this.client = client
    this.div = el(document.body, 'div', { id: 'surveyDiv' })
    void new SurveyIntro(this)
    void new SurveyQuestion1(this)
    void new SurveyQuestion2(this)
    void new SurveyQuestion3(this)
    void new SurveyQuestion4(this)
    void new SurveyQuestion5(this)
    void new SurveyQuestion6(this)
    void new SurveyQuestion7(this)
    void new SurveyQuestion8(this)
    void new SurveyQuestion9(this)
    void new SurveyQuestion10(this)
    void new SurveyComplete(this)
  }

  update(summary: SessionSummary): void {
    const visible = this.client.id !== '' && summary.state === 'survey'
    this.div.style.display = visible ? 'flex' : 'none'
    this.questions.forEach(question => question.update(summary))
  }

  submit(): void {
    const summary: SurveySummary = {
      id: this.client.id,
      answers: this.answers,
    }
    this.client.socket.emit('survey', summary)
  }
}
