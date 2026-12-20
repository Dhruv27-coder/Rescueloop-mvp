import type { DonationCategory, DonationUnit } from '../types'

export interface AssistantResult {
  foodName: string
  quantity: string
  unit: DonationUnit
  category: DonationCategory
  description: string
  notes: string[]
}

const UNIT_PATTERNS: Array<{ unit: DonationUnit; pattern: string }> = [
  { unit: 'plates', pattern: 'plates?' },
  { unit: 'meals', pattern: 'meals?' },
  { unit: 'servings', pattern: 'servings?|portions?' },
  { unit: 'kg', pattern: 'kgs?|kilos?|kilograms?' },
  { unit: 'boxes', pattern: 'boxes?|cartons?' },
  { unit: 'packs', pattern: 'packs?|packets?|packages?' },
  { unit: 'litres', pattern: 'litres?|liters?|ltrs?' },
  { unit: 'pieces', pattern: 'pieces?|pcs|items?|units?|loaves|loaf|bottles?|cans?' },
]

const UNIT_REGEX = new RegExp(
  `(\\d+(?:\\.\\d+)?)\\s*(?:x\\s*)?(${UNIT_PATTERNS.map((u) => u.pattern).join('|')})\\b`,
  'i',
)

const CATEGORY_KEYWORDS: Array<{ category: DonationCategory; words: string[] }> = [
  {
    category: 'Cooked Meal',
    words: [
      'pulao', 'pulav', 'biryani', 'rice', 'curry', 'roti', 'chapati', 'naan', 'sabzi', 'dal',
      'paneer', 'khichdi', 'idli', 'dosa', 'sambar', 'samosa', 'pav bhaji', 'noodles', 'pasta',
      'sandwich', 'burger', 'pizza', 'soup', 'meal', 'thali', 'cutlet', 'roll', 'manchurian',
      'chole', 'rajma', 'upma', 'poha', 'paratha', 'cooked', 'buffet', 'dinner', 'lunch', 'breakfast',
    ],
  },
  {
    category: 'Bakery',
    words: ['bread', 'loaf', 'loaves', 'cake', 'pastry', 'pastries', 'croissant', 'bun', 'buns', 'cookie', 'cookies', 'muffin', 'muffins', 'doughnut', 'donut', 'baguette', 'rusk', 'bakery'],
  },
  {
    category: 'Produce',
    words: ['apple', 'apples', 'banana', 'bananas', 'mango', 'mangoes', 'orange', 'oranges', 'fruit', 'fruits', 'vegetable', 'vegetables', 'salad', 'tomato', 'tomatoes', 'potato', 'potatoes', 'onion', 'onions', 'spinach', 'greens', 'produce', 'grapes', 'watermelon', 'cucumber', 'carrot', 'carrots'],
  },
  {
    category: 'Dairy',
    words: ['milk', 'curd', 'yogurt', 'yoghurt', 'cheese', 'butter', 'cream', 'lassi', 'buttermilk', 'dairy'],
  },
  {
    category: 'Packaged',
    words: ['biscuit', 'biscuits', 'snack', 'snacks', 'chips', 'packet', 'packets', 'flour', 'atta', 'sugar', 'oil', 'pulse', 'lentils', 'cereal', 'oats', 'canned', 'packaged', 'groceries', 'grocery'],
  },
  {
    category: 'Beverages',
    words: ['juice', 'water', 'tea', 'coffee', 'drink', 'drinks', 'beverage', 'beverages', 'soda', 'cola', 'smoothie', 'shake', 'lemonade'],
  },
]

const SMALL_WORDS = new Set(['of', 'and', 'with', 'in', 'on', 'the', 'a', 'an', 'for', 'to'])

function titleCase(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) =>
      index > 0 && SMALL_WORDS.has(word.toLowerCase())
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join(' ')
}

function detectUnit(rawUnit: string): DonationUnit {
  const value = rawUnit.toLowerCase()
  for (const { unit, pattern } of UNIT_PATTERNS) {
    if (new RegExp(`^(?:${pattern})$`, 'i').test(value)) return unit
  }
  return 'pieces'
}

function detectCategory(text: string): { category: DonationCategory; matched: boolean } {
  const lower = text.toLowerCase()
  for (const { category, words } of CATEGORY_KEYWORDS) {
    if (words.some((word) => new RegExp(`\\b${word}\\b`, 'i').test(lower))) {
      return { category, matched: true }
    }
  }
  return { category: 'Other', matched: false }
}

function detectFoodName(text: string): string {
  // "100 plates of vegetable pulao remaining after ..." -> "vegetable pulao"
  const afterOf = text.match(
    /\bof\s+([a-z][a-z\s-]{1,40}?)(?=\s+(?:remaining|left|leftover|left over|surplus|available|to spare|and\b|from\b|for\b|at\b|after\b|before\b)|[,.]|$)/i,
  )
  if (afterOf?.[1]) return titleCase(afterOf[1].trim())

  // "vegetable pulao is left over" / "fresh fruit available"
  const beforeState = text.match(
    /\b(?:have|has|had|got|with|are|is)\s+(?:some\s+)?([a-z][a-z\s-]{2,40}?)\s+(?:remaining|left|leftover|left over|surplus|available|to spare)\b/i,
  )
  if (beforeState?.[1]) {
    const candidate = beforeState[1].replace(/^\d+(?:\.\d+)?\s+\w+\s+/i, '').trim()
    if (candidate) return titleCase(candidate)
  }

  return ''
}

/**
 * Local, rule-based demo parser. It does not call any AI service.
 * It reads a plain-language sentence and extracts structured donation fields.
 */
export function parseDonationText(input: string): AssistantResult {
  const text = input.replace(/\s+/g, ' ').trim()
  const notes: string[] = []

  if (!text) {
    return {
      foodName: '',
      quantity: '',
      unit: 'plates',
      category: 'Other',
      description: '',
      notes: ['Type a sentence that describes the surplus food.'],
    }
  }

  const quantityMatch = text.match(UNIT_REGEX)
  const quantity = quantityMatch?.[1] ?? ''
  const unit = quantityMatch?.[2] ? detectUnit(quantityMatch[2]) : 'plates'
  if (!quantity) notes.push('Quantity not found. Add the amount manually.')

  const { category, matched } = detectCategory(text)
  if (!matched) notes.push('Category not recognised. It is set to "Other" — change it if needed.')

  const foodName = detectFoodName(text)
  if (!foodName) notes.push('Food name not found. Type a clear name before you continue.')

  const description = text.length > 280 ? `${text.slice(0, 277)}...` : text

  return { foodName, quantity, unit, category, description, notes }
}

export const ASSISTANT_EXAMPLES: string[] = [
  'We have 100 plates of vegetable pulao remaining after our college event.',
  'Our bakery has 30 packs of whole wheat bread left at closing time.',
  'The wedding buffet has 15 kg of paneer curry left over.',
  'We have 50 boxes of fresh apples from our orchard.',
]
