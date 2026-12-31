import { SPOKEN_ARABIC_COURSE_ID } from './learning-package.ts'

/** One flagship product: the Course and the Reader sold and presented together. */
export const PROGRAMME = {
  name: 'Complete Gulf Arabic Learning Programme',
  courseId: SPOKEN_ARABIC_COURSE_ID,
  // Displayed prices only. The storefront sets the amount charged.
  packagePrice: 1799,
  coursePrice: 1499,
  readerPrice: 499,
  counts: { weeks: 8, activities: 26, videos: 10, quizzes: 8, assignments: 8, stories: 40, clips: 950 },
} as const

export const STOREFRONT_ORIGIN = 'https://peregrineacademy.in'
export const READER_SAMPLE_URL = 'https://arabic.peregrineacademy.in/sample'

/** What each week covers. Lesson titles themselves come from the LMS database. */
export const WEEK_OUTCOMES = [
  'Introduce yourself and answer everyday Emirati greetings.',
  'Use numbers, dates and times for appointments, prices and shifts.',
  'Order food, ask what is in a dish and ask for the bill.',
  'Ask for directions and talk to a taxi driver.',
  'Talk about your family, your job and the people you work with.',
  'Ask about sizes, colours and prices in a shop.',
  'Build simple sentences, questions and negatives.',
  'Use polite forms of address and respond to hospitality.',
] as const

/** The five parts of "Khaliji Arabic Through Stories", as printed in the book. */
export const READER_PARTS = [
  { lessons: '1–8', title: 'Social Foundations & Everyday Life', stories: ['The Story at the Diwaniya', 'A Quick Coffee Before Work', 'Where Should We Go?'] },
  { lessons: '9–16', title: 'Professional Communication & Problem Solving', stories: ["Let's Agree on Something Clear", 'Let Me Think About It', 'The Review Meeting'] },
  { lessons: '17–24', title: 'Advanced Problem-Solving & Risk Management', stories: ["Let's Hear the Other Side", "Let's Confirm What We Agreed On", 'Reading Early Warning Signals'] },
  { lessons: '25–32', title: 'Adapting to Change & Professional Judgment', stories: ["Let's Prioritize", 'Where Do We Stand?', "Let's Save Time Without Losing Trust"] },
  { lessons: '33–40', title: 'Exceptions, Escalation & Final Integration', stories: ["Let's Come to a Decision", "Let's Know When to Stop", "Let's Handle It Properly When Everything Happens at Once"] },
] as const

/** Lesson 1 of the Reader, word for word from its free public sample. */
export const SAMPLE_LESSON = {
  title: 'The Story at the Diwaniya',
  titleAr: 'السالفة في الديوانية',
  context:
    "It's around 8:30 in the evening. Three friends are sitting in a Gulf diwaniya, drinking Arabic coffee. Rashid arrives late, and his friends immediately start teasing him.",
  lines: [
    ['ناصر', 'يا هلا والله! وينك يا راشد؟ تأخرت علينا.'],
    ['راشد', 'والله سامحوني، الزحمة ذبحتني. من يوم طلعت وأنا واقف بالشارع.'],
    ['خالد', 'إييه، دايم عندك عذر!'],
    ['راشد', 'لا والله، هالمرة صدق. حتى جوالي فصل، وما قدرت أتصل عليكم.'],
    ['ناصر', 'عاد الحين عرفت إنك تأخرت؟'],
    ['راشد', 'وش أسوي؟ قلت أوصل بسرعة، بس الطريق كان زحمة بشكل مو طبيعي.'],
    ['خالد', 'طيب، تعال اقعد. القهوة توها جاية.'],
    ['راشد', 'الله يسلمك. عطِني فنجال، من الصبح وأنا ما شربت قهوة.'],
    ['ناصر', 'من الصبح؟! وش فيك اليوم؟'],
    ['راشد', 'والله ما نمت زين البارح. عندي شغل كثير، وقمت بدري.'],
    ['خالد', 'أجل شكلك بتنام هنا الليلة.'],
    ['راشد', 'لا عاد! خلوني آخذ القهوة أول، وبعدها لكل حادث حديث.'],
    ['ناصر', 'ههههه، إي والله. خذ راحتك، البيت بيتك.'],
  ].map(([speaker, text], i) => ({ speaker, text, audio: `/audio/sample/l01_b_story_${String(i + 1).padStart(2, '0')}.mp3` })),
  vocabulary: [
    ['وينك؟', 'Where are you?', 'أين أنت؟'],
    ['الزحمة', 'Traffic, congestion', 'الازدحام'],
    ['هالمرة', 'This time', 'هذه المرة'],
    ['جوالي', 'My mobile', 'هاتفي'],
    ['فصل', 'Switched off, died', 'انطفأ'],
    ['الحين', 'Now', 'الآن'],
    ['توها', 'Just now', 'منذ قليل'],
    ['فنجال', 'Small coffee cup', 'فنجان'],
    ['البارح', 'Yesterday, last night', 'البارحة'],
    ['اقعد', 'Sit, stay', 'اجلس'],
  ].map(([khaliji, meaning, fusha]) => ({ khaliji, meaning, fusha })),
}

const SMALL = new Set(['and', 'or', 'of', 'the', 'in', 'at', 'to', '&'])
/** Lesson titles are stored in capitals ("GREETINGS & SELF - INTRODUCTION"); show them as normal text. */
export function lessonLabel(type: string, title: string): string {
  if (type === 'mcq') return 'Quiz'
  if (type === 'assignment') return 'Assignment'
  const clean = title.trim().replace(/\s+/g, ' ').replace(/ - /g, '-').replace(/ ,/g, ',').replace(/^part ?(\d+) (.+)$/i, '$2 (part $1)')
  if (/[a-z]/.test(title)) return clean
  // "PART3   CALENDAR" reads as "Calendar (part 3)".
  return clean.toLowerCase().split(/(\s+|-)/).map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join('')
}
