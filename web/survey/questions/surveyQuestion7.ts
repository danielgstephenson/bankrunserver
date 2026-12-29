import type { SessionSummary } from '../../../shared/summary.js'
import { el } from '../../builder.js'
import type { Survey } from '../survey.js'
import { SurveyQuestion } from '../surveyQuestion.js'

export class SurveyQuestion7 extends SurveyQuestion {
  inputA: HTMLInputElement
  inputB: HTMLInputElement
  inputC: HTMLInputElement
  submitButton: HTMLButtonElement

  constructor(survey: Survey) {
    super(survey, 7)
    const textBox = el(this.div, 'div')
    textBox.innerText =
      'Simon decided to invest $8,000 in the stock market one day early in 2009. Six months after he invested, on July 17, the stocks he had purchased were down 50%. Fortunately for Simon, from July 17 to October 17, the stocks he had purchased went up 75%. At this point, Simon'
    const radioGroup = el(this.div, 'div', { className: 'radioGroup' })
    radioGroup.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return
      this.submit()
    })
    const labelA = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputA = el(labelA, 'input', { type: 'radio', name: 'survey7', value: 'a' })
    labelA.append('has broken even in the stock market')
    const labelB = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputB = el(labelB, 'input', { type: 'radio', name: 'survey7', value: 'b' })
    labelB.append('is ahead of where he began')
    const labelC = el(radioGroup, 'label', { className: 'radioLabel' })
    this.inputC = el(labelC, 'input', { type: 'radio', name: 'survey7', value: 'c' })
    labelC.append('has lost money')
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
    const answer = this.inputA.checked ? 'a' : this.inputB.checked ? 'b' : 'c'
    this.survey.answers.push(answer)
    this.survey.questionId += 1
    this.survey.client.step()
  }
}
