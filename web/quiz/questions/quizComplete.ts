import { el } from '../../builder.js'
import { QuizQuestion } from '../quizQuestion.js'
import type { Quiz } from '../quiz.js'

export class QuizComplete extends QuizQuestion {
  constructor(quiz: Quiz) {
    super(quiz, 7)
    const textBox = el(this.div, 'div')
    textBox.innerHTML = 'You have now completed the quiz. <br> Please wait for everyone else to complete it.'
  }
}
