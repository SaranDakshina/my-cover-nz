import type { Answers, Field, Kind } from './types'
const yn: [string, string][] = [['no', 'No'], ['yes', 'Yes']]
const region: Field = { id: 'region', label: 'Where do you live?', type: 'choice', shared: true, options: [['akl', 'Auckland'], ['wlg', 'Wellington'], ['can', 'Canterbury'], ['other', 'Somewhere else']], why: 'Quake, flood, theft and crash risks differ by area.' }
const age: Field = { id: 'age', label: 'How old are you?', type: 'number', min: 16, max: 99, unit: 'years', shared: true, why: 'Age is one of the biggest things insurers price on.' }
const sex: Field = { id: 'sex', label: 'Sex on your policy', type: 'choice', shared: true, options: [['f', 'Female'], ['m', 'Male']], why: 'Insurers price men and women differently for this cover.' }
const smoker: Field = { id: 'smoker', label: 'Have you smoked or vaped in the past year?', type: 'choice', options: yn, shared: true, why: 'Smokers can pay about double for life and trauma cover.' }
const income: Field = { id: 'income', label: 'Your yearly pay before tax', type: 'money', shared: true, why: 'This sets how much cover makes sense.' }
const claims: Field = { id: 'claims', label: 'Claims in the past five years', type: 'choice', options: [[0, 'None'], [1, 'One'], [2, 'Two or more']], why: 'Past claims usually push the price up. Hiding them can void your cover.' }
const cond: Field = { id: 'conditions', label: 'Any health conditions now or in the past?', type: 'choice', options: yn, why: 'You must tell the insurer. Leaving something out is a common reason claims are refused.' }
const excess = (o: number[]): Field => ({ id: 'excess', label: 'Excess (what you pay first if you claim)', type: 'choice', options: o.map((x) => [x, '$' + x.toLocaleString('en-NZ')]), why: 'If a repair costs $3,000 and your excess is $500, you pay $500 and insurance pays the rest. A higher excess makes your regular price lower.' })
const is = (k: string, v: any) => (a: Answers) => a[k] === v

export interface Topic {
  name: string; title: string; one: string; fields: [string, Field[]][]; defaults: Answers
  covers: string[]; not: string[]; story: string; ready: string[]; asked: [string, string][]; ask: string[]
}
export const ORDER: Kind[] = ['car', 'house', 'contents', 'health', 'life', 'income', 'trauma', 'pet', 'travel']
export const BASE: Answers = { age: 35, sex: 'f', region: 'akl', smoker: 'no', income: 75000 }

export const TOPICS: Record<Kind, Topic> = {
  car: {
    name: 'Car', title: 'Car insurance', one: 'Pays when your car is damaged or stolen, or when you damage someone else’s.',
    defaults: { cover: 'full', value: 18000, excess: 500, claims: 0, parking: 'drive', young: 'no' },
    fields: [
      ['Your car', [
        { id: 'value', label: 'What’s your car worth today?', type: 'money', why: 'Look up similar cars for sale. This is roughly what you’d be paid if it’s written off.' },
        { id: 'cover', label: 'How much cover?', type: 'choice', options: [['full', 'Everything (comprehensive)'], ['tpft', 'Third party, fire and theft'], ['tp', 'Third party only']], desc: { full: 'Fixes your car and the other person’s', tpft: 'Fixes theirs. Yours only if it’s stolen or burnt', tp: 'Fixes theirs, but never yours' }, why: 'Third party pays for damage you do to others. Comprehensive also fixes your own car.' },
        { id: 'parking', label: 'Where is it parked overnight?', type: 'choice', options: [['garage', 'Garage'], ['drive', 'Driveway'], ['street', 'Street']], why: 'Cars on the street are easier to steal and bump.' }]],
      ['The drivers', [age, region, { id: 'young', label: 'Will anyone under 25 drive it?', type: 'choice', options: yn, why: 'Young drivers crash more often, so insurers charge more.' }, claims]],
      ['Your choice', [excess([250, 500, 1000, 2000])]]],
    covers: ['Crash damage to your car and other people’s', 'Theft and break-ins', 'Fire, flood and storm damage'], not: ['Drink or drug driving', 'Drivers you didn’t tell the insurer about', 'Wear, rust and breakdowns'],
    story: 'You reverse into a parked car. With comprehensive cover you pay your excess, and insurance fixes both cars.',
    ready: ['Number plate, make, model and year', 'Driver licence details for everyone who drives it', 'Dates of past crashes and claims', 'Your current policy and its renewal date'],
    asked: [['Who drives it, and how often?', 'Leaving out a regular driver can lead to a refused claim.'], ['Has it been modified?', 'Mags, turbos and lowered suspension change the risk.'], ['Do you use it for work, Uber or deliveries?', 'Private cover usually stops when you’re paid to drive.'], ['Has anyone lost their licence or been convicted?', 'Insurers can decline cover or claims over this.'], ['Is there money owing on it?', 'The lender gets paid first if it’s written off.']],
    ask: ['Is it insured for market value or an agreed value?', 'Do I pay an excess for a broken windscreen?', 'Can I choose my own repairer?', 'What extra excess applies to young drivers?'],
  },
  house: {
    name: 'House', title: 'House insurance', one: 'Pays to repair or rebuild your home after a fire, flood, quake or storm.',
    defaults: { area: 150, garage: 36, quality: 'standard', built: 'mid', excess: 500, claims: 0, hazard: 'no', use: 'own' },
    fields: [
      ['Your house', [
        { id: 'area', label: 'Floor area, without the garage', type: 'number', unit: 'm²', min: 30, max: 800, why: 'Rebuild cost is mostly floor area. Your council rates or sale listing will show it.' },
        { id: 'garage', label: 'Garage floor area', type: 'number', unit: 'm²', min: 0, max: 200, why: 'A single garage is about 18 m² and a double about 36 m².' },
        { id: 'quality', label: 'Build quality', type: 'choice', options: [['basic', 'Basic'], ['standard', 'Standard'], ['high', 'High end']], why: 'Stone benches, tall ceilings and custom joinery cost more to rebuild.' },
        { id: 'built', label: 'When was it built?', type: 'choice', options: [['old', 'Before 1940'], ['mid', '1940 to 2010'], ['new', 'After 2010']], why: 'Older homes can have wiring and linings that burn faster.' }]],
      ['Risk', [region, { id: 'hazard', label: 'Has the land flooded or slipped before?', type: 'choice', options: yn, why: 'Check the council LIM report and the Natural Hazards Portal.' }, { id: 'use', label: 'Who lives there?', type: 'choice', options: [['own', 'We do'], ['rent', 'Tenants'], ['empty', 'Often empty']], why: 'Rented and empty homes need different cover.' }, claims]],
      ['Your choice', [excess([500, 1000, 2500, 5000])]]],
    covers: ['Fire, storm, flood and quake damage', 'Burst pipes and other sudden leaks', 'Somewhere to stay during repairs, up to a limit'], not: ['Slow leaks, rot and wear', 'Poor building work', 'Damage while it’s been empty too long'],
    story: 'A pan fire spreads through the kitchen. Insurance pays the builder and helps with rent while you’re out.',
    ready: ['Address, year built and floor area', 'Wall and roof materials', 'When it was last rewired, re-roofed and replumbed', 'A LIM report if you’re buying', 'Your bank’s details if there’s a mortgage'],
    asked: [['What are the walls and roof made of?', 'It changes the fire risk and the rebuild cost.'], ['Is it weathertight and in good repair?', 'Existing damage isn’t covered.'], ['Is any part used for business or rented out?', 'You may need a different policy.'], ['Will it be empty for more than about 60 days?', 'Cover often shrinks or stops.'], ['Has any insurer refused you?', 'They’ll ask every time, so be upfront.']],
    ask: ['What happens if the rebuild costs more than my sum insured?', 'How much will you pay for somewhere to stay?', 'Are retaining walls and driveways included?', 'What’s the separate excess for natural hazards?'],
  },
  contents: {
    name: 'Contents', title: 'Contents insurance', one: 'Replaces your belongings if they’re stolen, burnt or broken.',
    defaults: { excess: 500, claims: 0, alarm: 'no', home: 'own' },
    fields: [
      ['Your home', [{ id: 'home', label: 'Do you own or rent?', type: 'choice', options: [['own', 'Own'], ['rent', 'Rent'], ['flat', 'Flat with others']], why: 'A landlord’s insurance never covers your things.' }, region, { id: 'alarm', label: 'Is there a burglar alarm?', type: 'choice', options: yn, why: 'Some insurers give a discount.' }, claims]],
      ['Your choice', [excess([250, 500, 1000, 2000])]]],
    covers: ['Theft, fire and flood', 'Your legal bill if you accidentally damage someone’s property', 'Often, things you carry with you in New Zealand'], not: ['Wear and tear', 'Full value of jewellery, bikes and phones unless listed', 'Tools and stock for your business'],
    story: 'Burglars take a laptop, TV and bike. Insurance pays to replace them, less your excess.',
    ready: ['A rough total for each room', 'Photos and receipts for expensive items', 'Valuations for jewellery and art'],
    asked: [['What locks and alarms do you have?', 'Better security can mean a lower price.'], ['Which items are worth more than about $2,000 each?', 'They may need to be listed to be fully covered.'], ['Do flatmates or boarders live with you?', 'Theft by someone in the house may not count.'], ['Do you run a business from home?', 'Work gear is often left out.']],
    ask: ['Do you pay for new items or second-hand value?', 'What’s the limit for each bike, ring or phone?', 'Am I covered if I damage my landlord’s property?', 'Are my things covered away from home?'],
  },
  health: {
    name: 'Health', title: 'Health insurance', one: 'Pays for private hospital treatment, so you wait less.',
    defaults: { excess: 500, partner: 'no', partnerAge: 35, kids: 0, conditions: 'no' },
    fields: [
      ['You', [age, sex, smoker, cond]],
      ['Who else?', [{ id: 'partner', label: 'Add a partner?', type: 'choice', options: yn }, { id: 'partnerAge', label: 'Partner’s age', type: 'number', min: 16, max: 99, unit: 'years', show: is('partner', 'yes') }, { id: 'kids', label: 'Children to add', type: 'number', min: 0, max: 10 }]],
      ['Your choice', [excess([0, 500, 1000, 2000])]]],
    covers: ['Private surgery and hospital stays', 'Cancer treatment, up to a limit', 'Tests and specialists, if you choose that option'], not: ['Health problems you already have, often at first', 'Emergencies, which public hospitals treat', 'GP visits, unless you pay extra'],
    story: 'Your knee needs surgery. You go private within weeks instead of joining the public waiting list.',
    ready: ['Your GP’s name', 'Past operations, tests and diagnoses with dates', 'Medicines you take', 'Family history of cancer, heart disease and diabetes'],
    asked: [['What’s your height and weight?', 'It’s part of how they judge risk.'], ['Have you seen a specialist or had tests lately?', 'Results you’re waiting on matter too.'], ['Did a parent or sibling get seriously ill young?', 'Some conditions run in families.'], ['What medicines do you take?', 'They point to conditions the insurer needs to know about.']],
    ask: ['Which of my conditions are left out, and can that be reviewed?', 'Does it pay for cancer drugs that Pharmac doesn’t fund?', 'Does the excess apply to each claim or each year?', 'How much has the price gone up in the past three years?'],
  },
  life: {
    name: 'Life', title: 'Life insurance', one: 'Pays your family a lump sum if you die.',
    defaults: { mortgage: 450000, debt: 10000, savings: 20000, dependants: 'yes', years: 5, conditions: 'no', amount: '' },
    fields: [
      ['What it needs to pay for', [
        { id: 'mortgage', label: 'Home loan left to pay', type: 'money' }, { id: 'debt', label: 'Other debts', type: 'money' },
        { id: 'dependants', label: 'Does anyone rely on your pay?', type: 'choice', options: yn, why: 'If nobody does, clearing debts may be enough.' },
        { ...income, show: is('dependants', 'yes') }, { id: 'years', label: 'Years of pay to replace', type: 'range', min: 1, max: 15, step: 1, unit: 'years', show: is('dependants', 'yes'), why: 'Many people pick the years until their youngest child leaves home.' },
        { id: 'savings', label: 'Savings your family could use', type: 'money' }]],
      ['You', [age, sex, smoker, cond]],
      ['Your choice', [{ id: 'amount', label: 'Cover amount, if you’d like a different one', type: 'money', hint: 'Leave empty to use our suggestion' }]]],
    covers: ['Death from illness or accident', 'Often, an early payout if you’re terminally ill', 'Often, some money straight away for a funeral'], not: ['Claims where health details were left out', 'Some causes of death in the first 13 months'],
    story: 'Sam dies with a $400,000 mortgage. The payout clears it, and the family keeps the home.',
    ready: ['Your health history, with dates', 'Height and weight', 'Family health history', 'Your mortgage and debt balances'],
    asked: [['Do you smoke, vape or use nicotine?', 'It can double the price.'], ['What’s your job, and is any of it dangerous?', 'Working at heights or at sea raises risk.'], ['Do you dive, climb, race or fly?', 'Risky hobbies can cost more or be left out.'], ['Which illnesses run in your family?', 'Heart disease, stroke and cancer matter most.']],
    ask: ['Will the price go up each year, or stay level?', 'Can I increase cover later without new health questions?', 'Is there a discount if I add other covers?', 'Who gets the money, and how fast?'],
  },
  income: {
    name: 'Income', title: 'Income protection', one: 'Pays you every month if you’re too sick to work.',
    defaults: { wait: 13, pays: '65', job: 'desk', self: 'no' },
    fields: [
      ['Your work', [income, { id: 'job', label: 'What’s your work like?', type: 'choice', options: [['desk', 'Mostly at a desk'], ['mixed', 'On your feet'], ['manual', 'Heavy or manual']], why: 'Physical jobs are harder to do when you’re unwell.' }, { id: 'self', label: 'Are you self-employed?', type: 'choice', options: yn }]],
      ['You', [age, smoker]],
      ['Your choice', [
        { id: 'wait', label: 'Wait before payments start', type: 'choice', options: [[4, '4 weeks'], [8, '8 weeks'], [13, '13 weeks'], [26, '26 weeks'], [52, '1 year']], why: 'Match this to your sick leave and savings. A longer wait costs less.' },
        { id: 'pays', label: 'Keep paying for up to', type: 'choice', options: [['2', '2 years'], ['5', '5 years'], ['65', 'Until I’m 65']], desc: { 2: 'Lowest price', 5: 'Middle price', 65: 'Highest price, most protection' }, why: 'Until 65 is the safest and costs the most.' }]]],
    covers: ['Illness that stops you working, like cancer', 'Often, injuries, with ACC payments taken off', 'Often, part-payments as you ease back to work'], not: ['Losing your job, unless you add it', 'Health problems you already have', 'The first weeks, during your wait'],
    story: 'Mia gets cancer and stops work for a year. After a 13-week wait, she’s paid every month until she’s back.',
    ready: ['Payslips, or two years of accounts if self-employed', 'How much sick leave you have', 'Your health history'],
    asked: [['What do you do each day at work?', 'Your job title alone doesn’t show the risk.'], ['How much sick leave and savings do you have?', 'It helps set the right wait.'], ['Have you had back pain, stress or depression?', 'These are common reasons people stop work, so they ask.']],
    ask: ['Does it pay if I can’t do my own job, or any job?', 'What’s taken off if ACC pays me too?', 'Is the payment taxed?', 'Can I pause it if I go on parental leave?'],
  },
  trauma: {
    name: 'Trauma', title: 'Trauma insurance', one: 'Pays a lump sum if you get a listed serious illness.',
    defaults: { months: 12, extra: 10000, conditions: 'no', amount: '' },
    fields: [
      ['What it needs to pay for', [income, { id: 'months', label: 'Months off work to plan for', type: 'range', min: 3, max: 24, step: 1, unit: 'months' }, { id: 'extra', label: 'Extra costs, like travel or treatment', type: 'money' }]],
      ['You', [age, sex, smoker, cond]],
      ['Your choice', [{ id: 'amount', label: 'Cover amount, if you’d like a different one', type: 'money', hint: 'Leave empty to use our suggestion' }]]],
    covers: ['Cancer, heart attack and stroke that meet the policy’s definition', 'Other listed illnesses', 'Anything you need: the money is yours to spend'], not: ['Illnesses that aren’t listed', 'Early or mild cases, sometimes', 'Illness found soon after you sign up'],
    story: 'Lee has a stroke. The payout covers the bills, so his partner can take time off too.',
    ready: ['Your health history, with dates', 'Family health history', 'Any life or health policies you have'],
    asked: [['Did a parent or sibling have cancer, a stroke or heart disease?', 'At what age matters too.'], ['Have you had odd results, lumps or chest pain?', 'Even if a doctor said it was fine.'], ['Do you smoke or vape?', 'Smokers can pay about double.']],
    ask: ['How severe must cancer or a heart attack be before you pay?', 'Does a claim reduce my life cover?', 'Do you pay part of the money for early-stage illness?', 'Can I claim more than once?'],
  },
  pet: {
    name: 'Pet', title: 'Pet insurance', one: 'Helps pay the vet when your dog or cat is sick or hurt.',
    defaults: { pet: 'dog', dogSize: 'small', catType: 'moggy', petAge: 3, level: 'full', flat: 'no' },
    fields: [
      ['Your pet', [{ id: 'pet', label: 'Who are we covering?', type: 'choice', options: [['dog', 'Dog'], ['cat', 'Cat']] }, { id: 'dogSize', label: 'How big?', type: 'choice', options: [['small', 'Small or medium'], ['large', 'Large']], show: (a) => a.pet !== 'cat', why: 'Big dogs have more joint trouble and need bigger doses.' }, { id: 'flat', label: 'Is it a flat-faced breed?', type: 'choice', options: yn, show: (a) => a.pet !== 'cat', why: 'Pugs and bulldogs often have breathing problems.' }, { id: 'catType', label: 'What kind?', type: 'choice', options: [['moggy', 'Moggy'], ['pedigree', 'Pedigree']], show: is('pet', 'cat') }, { id: 'petAge', label: 'Pet’s age', type: 'number', min: 0, max: 20, unit: 'years', why: 'Older pets see the vet more.' }]],
      ['Your choice', [{ id: 'level', label: 'How much cover?', type: 'choice', options: [['full', 'Everything'], ['mid', 'Mid-range'], ['acc', 'Accidents only']], desc: { full: 'Accidents and illness, with high limits', mid: 'Accidents and illness, with lower limits', acc: 'Injuries only, not illness' } }]]],
    covers: ['Accidents, like broken legs', 'Illness, like cancer or infections', 'Surgery and hospital stays'], not: ['Problems your pet already has', 'Vaccines, desexing and check-ups, on most plans', 'Illness in the first weeks'],
    story: 'Your dog eats a sock and needs surgery. Insurance pays most of the bill.',
    ready: ['Breed, age and microchip number', 'Vet records', 'Vaccination dates'],
    asked: [['Has your pet been to the vet for anything?', 'Old problems won’t be covered.'], ['Are vaccinations up to date?', 'Illnesses a vaccine prevents may be left out.'], ['Is it a working or breeding animal?', 'You may need special cover.']],
    ask: ['What share of each bill do I pay?', 'Is there a yearly limit?', 'Are hip and breathing problems covered for my breed?', 'How much will it cost when my pet is 10?'],
  },
  travel: {
    name: 'Travel', title: 'Travel insurance', one: 'Pays for medical emergencies, cancelled trips and lost bags.',
    defaults: { dest: 'au', days: 10, adults: 1, kids: 0, risky: 'no', conditions: 'no' },
    fields: [
      ['Your trip', [{ id: 'dest', label: 'Where to?', type: 'choice', options: [['au', 'Australia'], ['pac', 'Pacific Islands'], ['asia', 'Asia'], ['eu', 'UK and Europe'], ['us', 'USA and Canada']], hint: 'Going to several? Pick the dearest, usually the USA.', why: 'Hospital bills in the USA are huge, so cover costs more.' }, { id: 'days', label: 'How many days?', type: 'number', min: 1, max: 365, unit: 'days' }, { id: 'risky', label: 'Any skiing, cruises or motorbikes?', type: 'choice', options: yn }]],
      ['Who’s going?', [{ ...age, label: 'Age of the oldest traveller' }, { id: 'adults', label: 'Adults', type: 'number', min: 1, max: 10 }, { id: 'kids', label: 'Children', type: 'number', min: 0, max: 10 }, cond]]],
    covers: ['Hospital and flights home if you’re sick', 'Cancelled trips, for listed reasons', 'Lost, stolen or late bags'], not: ['Health problems you didn’t declare', 'Trips to places with a “do not travel” warning', 'Accidents after too much alcohol'],
    story: 'You break a leg in Sydney. Insurance pays for treatment that isn’t free, and gets you home.',
    ready: ['Dates and countries', 'Total cost of the trip', 'Health conditions and medicines for everyone going', 'Your credit card’s insurance terms'],
    asked: [['Does anyone have a health condition?', 'Even well-controlled ones need declaring.'], ['What will you do there?', 'Scooters and diving are often left out.'], ['When did you book?', 'Buy cover when you book, so cancellations count.']],
    ask: ['Is medical cover unlimited?', 'What reasons can I cancel for?', 'Am I covered on a scooter or motorbike?', 'What’s the limit for one phone or camera?'],
  },
}
export const WORDS: [string, string][] = [['Policy', 'Your agreement with the insurer.'], ['Premium', 'The price you pay for insurance.'], ['Excess', 'What you pay first when you claim. The insurer pays the rest.'], ['Claim', 'Asking the insurer to pay.'], ['Quote', 'The price an insurer offers you. It’s free to ask.'], ['Sum insured', 'The most the insurer will pay.'], ['Market value', 'What your car would sell for today.'], ['Exclusion', 'Something the policy won’t pay for.'], ['Disclosure', 'Telling the insurer everything that matters before you sign.'], ['Adviser', 'A licensed person who helps you choose. Insurers usually pay them.']]
export const SOURCES: [string, string][] = [
  ['Quashed Index, Q3 2026: car, house and contents averages', 'https://quashed.co.nz/insurance-index/'], ['Quashed: car prices by age and cover', 'https://quashed.co.nz/car-insurance/guide/comprehensive-vs-third-party/'],
  ['QuoteHub Premium Index, Sept 2026: life and trauma', 'https://www.quotehub.co.nz/quotes'], ['QuoteHub: health prices by age, from Policywise', 'https://www.quotehub.co.nz/blog/health-insurance-cost-by-age-nz'],
  ['RiskDirect, Oct 2026: income protection', 'https://riskdirect.co.nz/insights/how-long-should-your-income-protection-waiting-period-be'], ['Compare.org.nz: pet costs', 'https://compare.org.nz/compare-pet-insurance/'],
  ['Quashed: travel prices', 'https://quashed.co.nz/insurance/travel/guide/travel-insurance-nz-medical-cancellation-cover/'], ['MoneyHub: building cost per square metre', 'https://www.moneyhub.co.nz/building-costs-per-square-metre.html'],
  ['Compare.org.nz: online review scores', 'https://compare.org.nz/reviews/'], ['Canstar car awards 2026', 'https://www.canstar.co.nz/car-insurance/awards/'], ['Canstar home and contents awards 2026', 'https://www.canstar.co.nz/home-contents-insurance/awards/'],
  ['Consumer NZ health survey, 2025–26', 'https://www.consumer.org.nz/money/insurance/health-insurance/yeah-nah-awards-nib-health-insurances-unhealthy-customer-satisfaction-scores'], ['LifeCovered: life claims and sample prices', 'https://www.lifecovered.nz/best-life-insurance/'],
  ['ICNZ guide to buying home insurance', 'https://www.icnz.org.nz/wp-content/uploads/2025/07/ICNZ-Consumer-Guide-2025-–-Consumer-guide-to-purchasing-home-insurance.pdf']]
