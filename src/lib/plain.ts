import type { Kind } from './types'
/** Plain-language explanations for people new to insurance. */
export const TILES: [Kind, string, string][] = [
  ['car', 'Car', 'Crashes and theft'], ['house', 'House', 'Fire, flood, quake'], ['contents', 'Belongings', 'Theft and damage'],
  ['health', 'Health', 'Private hospital'], ['life', 'Life', 'Money for family'], ['income', 'Income', 'Pay if you’re sick'],
  ['trauma', 'Illness', 'Cancer, stroke, heart'], ['pet', 'Pet', 'Vet bills'], ['travel', 'Travel', 'Trips overseas'],
]
export const PLAIN: Record<Kind, { my: string; what: string; tells: string[]; who: string }> = {
  car: { my: 'My car', what: 'Pays to fix your car, or someone else’s, after a crash. It can also cover theft and fire.', tells: ['What you’d pay each month', 'How much you’d save with a different type of cover', 'Which car insurers people rate highly'], who: 'Anyone who drives. If you hit an expensive car without insurance, you may have to pay for it yourself.' },
  house: { my: 'My house', what: 'Pays to repair or rebuild your home after a fire, flood, storm or earthquake.', tells: ['What it would cost to rebuild your home', 'What you’d pay each month to insure it', 'Which house insurers people rate highly'], who: 'People who own their home. Renters don’t need it, because the landlord insures the building.' },
  contents: { my: 'My belongings', what: 'Pays to replace the things inside your home, like your TV, clothes and furniture, if they’re stolen or damaged.', tells: ['What all your things would cost to replace, room by room', 'What you’d pay each month to insure them', 'Which contents insurers people rate highly'], who: 'Renters and owners. Your landlord’s insurance doesn’t cover your things.' },
  health: { my: 'My health', what: 'Pays for treatment in a private hospital, so you don’t have to wait in the public queue.', tells: ['What you’d pay each month at your age', 'Estimated prices for five insurers, side by side', 'How much you’d save by paying the first part yourself'], who: 'People who want faster treatment. It’s optional, because public hospitals still treat emergencies.' },
  life: { my: 'My family, if I die', what: 'Pays your family a large sum of money if you die, so they can pay off the home loan and keep living.', tells: ['How much money your family would need', 'What you’d pay each month for that amount', 'Estimated prices for five insurers, side by side'], who: 'People with a home loan, children, or anyone who relies on their pay.' },
  income: { my: 'My pay, if I’m sick', what: 'Pays you money every month if you’re too sick to work.', tells: ['How much you could be paid each month', 'What you’d pay each month for that', 'How the price drops if you can wait longer for payments to start'], who: 'People who couldn’t pay their bills without a wage. ACC helps after accidents, but not with most illnesses.' },
  trauma: { my: 'A serious illness', what: 'Pays you one large sum if you get a serious illness, like cancer, a heart attack or a stroke.', tells: ['How much money would cover your time off work', 'What you’d pay each month for that amount', 'Which insurers offer it'], who: 'People who’d need money for time off, treatment or travel. You can spend it on anything.' },
  pet: { my: 'My pet', what: 'Helps pay the vet when your dog or cat is sick or injured.', tells: ['What you’d pay each month for your pet', 'How the price changes with less cover', 'Which pet insurers people rate highly'], who: 'Pet owners who’d struggle with a sudden vet bill in the thousands.' },
  travel: { my: 'My trip', what: 'Pays if you get sick overseas, have to cancel, or lose your bags.', tells: ['What you’d pay for the whole trip', 'How the price changes by country and length', 'Which travel insurers people rate highly'], who: 'Anyone going overseas. A hospital stay in some countries can cost more than a house deposit.' },
}
export const FAQ: [string, string][] = [
  ['What is insurance?', 'You pay a company a small amount regularly. If something bad happens, they pay the big bill. If nothing happens, you don’t get the money back.'],
  ['Can I buy insurance here?', 'No. We help you work out a fair price and choose who to call. You buy directly from the insurer.'],
  ['Are these prices real?', 'They’re estimates, based on prices published in New Zealand and your answers. Only an insurer can give you an exact price, called a quote. Quotes are free.'],
  ['What is an excess?', 'The part you pay first when you claim. If a repair costs $3,000 and your excess is $500, you pay $500 and the insurer pays $2,500. A higher excess makes your regular price lower.'],
  ['Do I need all nine types?', 'Most people don’t. Open My plan, tick what’s true for you, and we’ll show which usually come first.'],
  ['Do you keep my details?', 'Your answers stay in this browser. We don’t ask for your name, email or phone number.'],
]
