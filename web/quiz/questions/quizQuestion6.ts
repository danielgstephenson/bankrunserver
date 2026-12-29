import { el } from '../../builder.js'
import { QuizQuestion } from '../quizQuestion.js'
import type { Quiz } from '../quiz.js'

export class QuizQuestion6 extends QuizQuestion {
  errorDiv: HTMLDivElement
  correctDiv: HTMLDivElement
  yesButton: HTMLButtonElement
  noButton: HTMLButtonElement
  continueButton: HTMLButtonElement
  errorOpacity = 0

  constructor(quiz: Quiz) {
    super(quiz, 6)
    const textBox = el(this.div, 'div')
    textBox.innerText = 'If a creditor withdraws, do they always earn more by withdrawing in stage 1 than withdrawing in stage 2?'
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
    this.correctDiv.innerHTML = `Correct. If the quality is high or sufficient unliquidated funds remain in the investment pool, then a creditor who withdraws in stage 2 may earn $12.`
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
    const socket = this.quiz.client.socket
    const id = this.quiz.client.id
    socket.emit('quizComplete', id)
    this.quiz.questionId += 1
    this.quiz.client.step()
  }

  error(): void {
    this.errorOpacity = 1
    this.errorDiv.style.opacity = `${this.errorOpacity}`
  }
}
