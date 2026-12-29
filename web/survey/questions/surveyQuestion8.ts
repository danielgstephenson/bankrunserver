import type { SessionSummary } from '../../../shared/summary.js'
import { el } from '../../builder.js'
import type { Survey } from '../survey.js'
import { SurveyQuestion } from '../surveyQuestion.js'

export class SurveyQuestion8 extends SurveyQuestion {
  inputA: HTMLInputElement
  inputB: HTMLInputElement
  inputC: HTMLInputElement
  submitButton: HTMLButtonElement

  constructor(survey: Survey) {
    super(survey, 8)
    const textBox = el(this.div, 'div')
    textBox.innerText = 'Please indicate your Gender by selecting one of the radio dials.'
    const radioGroup = el(this.div, 'div', { className: 'radioGroup' })
    radioGroup.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return
      this.submit()
    })
    const labelA = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputA = el(labelA, 'input', { type: 'radio', name: 'survey8', value: 'male' })
    labelA.append('Male')
    const labelB = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputB = el(labelB, 'input', { type: 'radio', name: 'survey8', value: 'female' })
    labelB.append('Female')
    const labelC = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputC = el(labelC, 'input', { type: 'radio', name: 'survey8', value: 'other' })
    labelC.append('Other')
    this.submitButton = el(this.div, 'button', { textContent: 'Submit', className: 'answerButton' })
    this.submitButton.onclick = () => this.submit()
  }

  override update(_summary: SessionSummary): void {
    super.update(_summary)
    const answered = this.inputA.checked || this.inputB.checked || this.inputC.checked
    this.submitButton.style.display = answered ? 'block' : 'none'
  }

  submit(): void {
    const answered = this.inputA.checked || this.inputB.checked || this.inputC.checked
    if (!answered) return
    const answer = this.inputA.checked ? 'male' : this.inputB.checked ? 'female' : 'other'
    this.survey.answers.push(answer)
    this.survey.questionId += 1
    this.survey.client.step()
  }
}
