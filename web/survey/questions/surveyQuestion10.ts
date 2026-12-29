import { range } from '../../../shared/math.js'
import type { SessionSummary } from '../../../shared/summary.js'
import { el } from '../../builder.js'
import type { Survey } from '../survey.js'
import { SurveyQuestion } from '../surveyQuestion.js'

export class SurveyQuestion10 extends SurveyQuestion {
  submitButton: HTMLButtonElement
  inputs: HTMLInputElement[] = []

  constructor(survey: Survey) {
    super(survey, 10)
    const textBox = el(this.div, 'div')
    textBox.innerText = 'In general, how willing or unwilling are you to take risks? Please refer to the scale below to select your answer.'
    const scale = el(this.div, 'div', { className: 'scale' })
    const anchors = el(scale, 'div', { className: 'scaleAnchors' })
    el(anchors, 'div', { textContent: 'Completely unwilling to take risks' })
    el(anchors, 'div', { textContent: 'Completely willing to take risks' })
    const row = el(scale, 'div', { className: 'scaleRow' })
    range(11).forEach(i => {
      const label = el(row, 'label', { className: 'scaleLabel' })
      label.append(i.toFixed(0))
      this.inputs[i] = el(label, 'input', { type: 'radio', name: 'survey10', value: i.toFixed(0) })
    })
    scale.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return
      this.submit()
    })
    this.submitButton = el(this.div, 'button', { textContent: 'Submit', className: 'answerButton' })
    this.submitButton.onclick = () => this.submit()
  }

  override update(summary: SessionSummary): void {
    super.update(summary)
    const answered = this.inputs.some(input => input.checked)
    this.submitButton.style.display = answered ? 'block' : 'none'
  }

  submit(): void {
    const checked = this.inputs.find(input => input.checked)
    if (checked == null) return
    this.survey.answers.push(checked.value)
    this.survey.questionId += 1
    this.survey.submit()
    this.survey.client.step()
  }
}
