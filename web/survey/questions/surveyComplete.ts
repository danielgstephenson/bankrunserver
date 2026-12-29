import { el } from '../../builder.js'
import type { Survey } from '../survey.js'
import { SurveyQuestion } from '../surveyQuestion.js'

export class SurveyComplete extends SurveyQuestion {
  constructor(survey: Survey) {
    super(survey, 11)
    const textBox1 = el(this.div, 'div')
    textBox1.innerText = 'The survey is complete.'
    textBox1.style.textAlign = 'center'
    const textBox2 = el(this.div, 'div')
    textBox2.innerText = 'Please wait while your payment is prepared.'
    textBox2.style.textAlign = 'center'
  }
}
