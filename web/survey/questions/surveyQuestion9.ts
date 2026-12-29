import type { SessionSummary } from '../../../shared/summary.js'
import { el } from '../../builder.js'
import type { Survey } from '../survey.js'
import { SurveyQuestion } from '../surveyQuestion.js'

export class SurveyQuestion9 extends SurveyQuestion {
  inputA: HTMLInputElement
  inputB: HTMLInputElement
  inputC: HTMLInputElement
  inputD: HTMLInputElement
  inputE: HTMLInputElement
  submitButton: HTMLButtonElement

  constructor(survey: Survey) {
    super(survey, 9)
    const textBox = el(this.div, 'div')
    textBox.innerText = 'What is your primary area of study?'
    const radioGroup = el(this.div, 'div', { className: 'radioGroup' })
    radioGroup.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return
      this.submit()
    })
    const labelA = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputA = el(labelA, 'input', { type: 'radio', name: 'survey9', value: 'Engineering' })
    labelA.append('Engineering')
    const labelB = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputB = el(labelB, 'input', { type: 'radio', name: 'survey9', value: 'Computer Science' })
    labelB.append('Computer Science')
    const labelC = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputC = el(labelC, 'input', { type: 'radio', name: 'survey9', value: 'Business' })
    labelC.append('Business')
    const labelD = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputD = el(labelD, 'input', { type: 'radio', name: 'survey9', value: 'Economics' })
    labelD.append('Economics')
    const labelE = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputE = el(labelE, 'input', { type: 'radio', name: 'survey9', value: 'Other' })
    labelE.append('Other')
    this.submitButton = el(this.div, 'button', { textContent: 'Submit', className: 'answerButton' })
    this.submitButton.onclick = () => this.submit()
  }

  override update(_summary: SessionSummary): void {
    super.update(_summary)
    const answered = this.inputA.checked || this.inputB.checked || this.inputC.checked || this.inputD.checked || this.inputE.checked
    this.submitButton.style.display = answered ? 'block' : 'none'
  }

  submit(): void {
    const answered = this.inputA.checked || this.inputB.checked || this.inputC.checked || this.inputD.checked || this.inputE.checked
    if (!answered) return
    const answer = this.inputA.checked
      ? 'engineering'
      : this.inputB.checked
        ? 'computer science'
        : this.inputC.checked
          ? 'business'
          : this.inputD.checked
            ? 'economics'
            : 'other'
    this.survey.answers.push(answer)
    this.survey.questionId += 1
    this.survey.client.step()
  }
}
