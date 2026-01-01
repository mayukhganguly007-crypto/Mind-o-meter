
import { QuizQuestion } from './types';

export const QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    category: 'Cognitive',
    text: "How often do you feel your thoughts are 'racing' faster than you can process them?",
    options: [
      { label: "Almost never", value: 4 },
      { label: "Occasionally", value: 3 },
      { label: "Frequently", value: 2 },
      { label: "Always", value: 1 }
    ]
  },
  {
    id: 2,
    category: 'Emotional',
    text: "When you experience a strong emotion, do you feel it clearly in your body?",
    options: [
      { label: "I feel completely disconnected", value: 1 },
      { label: "Vaguely, but not clearly", value: 2 },
      { label: "Moderately aware", value: 3 },
      { label: "Strong physiological awareness", value: 4 }
    ]
  },
  {
    id: 3,
    category: 'Physical',
    text: "How well can you maintain focus on a single task without distraction?",
    options: [
      { label: "Deep flow state easily", value: 4 },
      { label: "Decent focus with effort", value: 3 },
      { label: "Often distracted", value: 2 },
      { label: "Impossible to focus", value: 1 }
    ]
  },
  {
    id: 4,
    category: 'Cognitive',
    text: "Do you experience 'Brain Fog' (confusion, forgetfulness, lack of mental clarity)?",
    options: [
      { label: "Never", value: 4 },
      { label: "Rarely", value: 3 },
      { label: "Often", value: 2 },
      { label: "Constant fog", value: 1 }
    ]
  },
  {
    id: 5,
    category: 'Spiritual',
    text: "How aligned do your daily actions feel with your internal values and desires?",
    options: [
      { label: "Perfectly aligned", value: 4 },
      { label: "Mostly aligned", value: 3 },
      { label: "Somewhat dissonant", value: 2 },
      { label: "Completely out of sync", value: 1 }
    ]
  },
  {
    id: 6,
    category: 'Physical',
    text: "How would you describe your sleep quality recently?",
    options: [
      { label: "Restorative and deep", value: 4 },
      { label: "Good, but could be better", value: 3 },
      { label: "Restless and fragmented", value: 2 },
      { label: "I struggle with insomnia", value: 1 }
    ]
  }
];
