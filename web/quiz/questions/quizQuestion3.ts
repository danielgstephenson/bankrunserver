import type { SessionSummary } from '../../../shared/summary.js'
import { el } from '../../builder.js'
import { QuizQuestion } from '../quizQuestion.js'
import type { Quiz } from '../quiz.js'

export class QuizQuestion3 extends QuizQuestion {
  errorDiv: HTMLDivElement
  correctDiv: HTMLDivElement
  yesButton: HTMLButtonElement
  noButton: HTMLButtonElement
  continueButton: HTMLButtonElement
  errorOpacity = 0

  constructor(quiz: Quiz) {
    super(quiz, 3)
    const textBox = el(this.div, 'div')
    textBox.innerText = 'Prior to Stage 1, will the period’s investment quality be revealed to 5 creditors?'
    const answerRow = el(this.div, 'div', { className: 'answerRow' })
    this.yesButton = el(answerRow, 'button', { textContent: 'Yes', className: 'answerButton' })
    this.yesButton.onclick = () => this.yes()
    this.noButton = el(answerRow, 'button', { textContent: 'No', className: 'answerButton' })
    this.noButton.onclick = () => this.no()
    this.errorDiv = el(this.div, 'div', { className: 'questionErrorDiv' })
    this.errorDiv.innerHTML = 'Incorrect <br> Please try again'
    setInterval(() => {
      this.errorOpacity *= 0.95
      this.errorDiv.style.opacity = `${this.errorOpacity}`
    }, 100)
    this.continueButton = el(this.div, 'button', { textContent: 'Continue', className: 'answerButton' })
    this.continueButton.onclick = () => this.continue()
    this.continueButton.style.display = 'none'
    this.correctDiv = el(this.div, 'div', { className: 'questionCorrectDiv' })
    this.correctDiv.style.display = 'none'
  }

  override update(summary: SessionSummary): void {
    super.update(summary)
    const informedCount = Math.round(10 * summary.treatment.pi)
    const countText = informedCount === 1 ? '1 investor' : `${informedCount} creditor`
    this.correctDiv.innerHTML = `Correct. The period's investment quality will only be revealed to ${countText}.`
  }

  yes(): void {
    this.error()
  }

  no(): void {
    this.yesButton.style.display = 'none'
    this.noButton.style.display = 'none'
    this.errorDiv.style.display = 'none'
    this.correctDiv.style.display = 'block'
    this.continueButton.style.display = 'block'
  }

  continue(): void {
    this.quiz.questionId += 1
    this.quiz.client.step()
  }

  error(): void {
    this.errorOpacity = 1
    this.errorDiv.style.opacity = `${this.errorOpacity}`
  }
}
