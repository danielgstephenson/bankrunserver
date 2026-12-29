import type { SessionSummary } from '../../../shared/summary.js'
import { el } from '../../builder.js'
import type { Survey } from '../survey.js'
import { SurveyQuestion } from '../surveyQuestion.js'

export class SurveyQuestion6 extends SurveyQuestion {
  input: HTMLInputElement
  submitButton: HTMLButtonElement

  constructor(survey: Survey) {
    super(survey, 6)
    const textBox = el(this.div, 'div')
    textBox.innerText = 'A man buys a pig for $60, sells it for $70, buys it back for $80 and sells it finally for $90. How much has he made?'
    const inputRow = el(this.div, 'div', { className: 'dollar' })
    this.input = el(inputRow, 'input', { id: 'idInput', type: 'text' })
    this.input.style.width = '20vmin'
    this.input.type = 'number'
    this.input.step = '1'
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
