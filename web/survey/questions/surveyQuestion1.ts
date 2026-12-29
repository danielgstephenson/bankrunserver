import type { SessionSummary } from '../../../shared/summary.js'
import { el } from '../../builder.js'
import type { Survey } from '../survey.js'
import { SurveyQuestion } from '../surveyQuestion.js'

export class SurveyQuestion1 extends SurveyQuestion {
  input: HTMLInputElement
  submitButton: HTMLButtonElement

  constructor(survey: Survey) {
    super(survey, 1)
    const textBox = el(this.div, 'div')
    textBox.innerText = 'A bat and a ball cost $1.10 in total. The bat costs a dollar more than the ball. How much does the ball cost?'
    const inputRow = el(this.div, 'div', { className: 'dollar' })
    this.input = el(inputRow, 'input', { id: 'idInput', type: 'text' })
    this.input.style.width = '20vmin'
    this.input.type = 'number'
    this.input.step = '0.01'
    this.input.inputMode = 'decimal'
    this.input.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return
      this.submit()
    })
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
