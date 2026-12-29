import type { SessionSummary } from '../../../shared/summary.js'
import { el } from '../../builder.js'
import type { Survey } from '../survey.js'
import { SurveyQuestion } from '../surveyQuestion.js'

export class SurveyQuestion5 extends SurveyQuestion {
  input: HTMLInputElement
  submitButton: HTMLButtonElement

  constructor(survey: Survey) {
    super(survey, 5)
    const textBox = el(this.div, 'div')
    textBox.innerText = 'Jerry received both the 15th highest and the 15th lowest mark in the class. How many students are in the class?'
    const inputRow = el(this.div, 'div', { className: 'inputRow' })
    this.input = el(inputRow, 'input', { id: 'idInput', type: 'text' })
    this.input.style.width = '20vmin'
    this.input.type = 'number'
    this.input.step = '1'
    this.input.inputMode = 'decimal'
    this.input.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return
      this.submit()
    })
    const label = el(inputRow, 'div')
    label.innerText = ' students'
    this.submitButton = el(this.div, 'button', { textContent: 'Submit', className: 'answerButton' })
    this.submitButton.onclick = () => this.submit()
  }

  override update(_summary: SessionSummary): void {
    super.update(_summary)
    this.submitButton.style.display = this.input.value.length > 0 ? 'block' : 'none'
  }

  submit(): void {
    if (this.input.value.length == 0) return
    this.survey.answers.push(this.input.value)
    this.survey.questionId += 1
    this.survey.client.step()
  }
}
