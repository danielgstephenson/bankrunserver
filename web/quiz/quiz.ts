import type { SessionSummary } from '../../shared/summary.js'
import { el } from '../builder.js'
import type { Client } from '../client.js'
import type { QuizQuestion } from './quizQuestion.js'
import { QuizQuestion1 } from './questions/quizQuestion1.js'
import { QuizQuestion2 } from './questions/quizQuestion2.js'
import { QuizQuestion3 } from './questions/quizQuestion3.js'
import { QuizQuestion4 } from './questions/quizQuestion4.js'
import { QuizQuestion5 } from './questions/quizQuestion5.js'
import { QuizQuestion6 } from './questions/quizQuestion6.js'
import { QuizComplete } from './questions/quizComplete.js'

export class Quiz {
  client: Client
  div: HTMLDivElement
  questionId = 1
  questions: QuizQuestion[] = []

  constructor(client: Client) {
    this.client = client
    this.div = el(document.body, 'div', { id: 'quizDiv' })
    void new QuizQuestion1(this)
    void new QuizQuestion2(this)
    void new QuizQuestion3(this)
    void new QuizQuestion4(this)
    void new QuizQuestion5(this)
    void new QuizQuestion6(this)
    void new QuizComplete(this)
  }

  update(summary: SessionSummary): void {
    const visible = this.client.id !== '' && summary.state === 'quiz'
    this.div.style.display = visible ? 'flex' : 'none'
    this.questions.forEach(question => question.update(summary))
  }
}
