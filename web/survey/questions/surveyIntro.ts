import { el } from '../../builder.js'
import type { Survey } from '../survey.js'
import { SurveyQuestion } from '../surveyQuestion.js'

export class SurveyIntro extends SurveyQuestion {
  beginButton: HTMLButtonElement

  constructor(survey: Survey) {
    super(survey, 0)
    const textBox = el(this.div, 'div')
    textBox.innerText = 'Please complete the survey.'
    textBox.style.textAlign = 'center'
    this.beginButton = el(this.div, 'button', { textContent: 'Begin Survey', className: 'answerButton' })
    this.beginButton.style.width = '50vmin'
    this.beginButton.onclick = () => this.beginSurvey()
  }

  beginSurvey(): void {
    this.survey.questionId += 1
    this.survey.client.step()
  }
}
