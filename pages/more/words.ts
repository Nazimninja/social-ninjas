/* The words of the smaller pages: free tools, AI products, jobs, growth systems. The pages, the static pages and
   what Google reads (scripts/prerender.js) all come from here. */

export const TOOLS_META = {
  title: "Free Tools | Social Ninja's",
  description: "Free tools from Social Ninja's: WhatsApp link generator, take-home pay calculator, hourly-to-salary converter and mortgage calculator.",
};
export const TOOLS = [
  { title: 'WhatsApp link generator', text: 'A link and a QR code that open a chat with you. The first message is already written.', url: 'https://linkwa.in/' },
  { title: 'US take-home pay calculator', text: 'What is left of a salary after federal, state and FICA taxes, for all 50 US states.', url: 'https://salary.socialninjas.in/salary-calculator/' },
  { title: 'Hourly to salary calculator', text: 'Turn an hourly wage into weekly, monthly and yearly pay, with overtime.', url: 'https://salary.socialninjas.in/' },
  { title: 'Mortgage calculator', text: 'Your monthly payment with property tax, home insurance and PMI.', url: 'https://mortgage.socialninjas.in/' },
];
export const TOOLS_FAQ = [
  { q: 'Is the WhatsApp link generator free?', a: 'Yes. It is free and you do not need to sign up.' },
  { q: 'Do the salary calculators work for all 50 US states?', a: 'Yes. They include federal income tax, FICA (Social Security and Medicare) and state taxes. The result is an estimate, not tax advice.' },
  { q: 'Do you store my numbers?', a: 'No. The tools work inside your browser. We do not store your numbers, salary or phone number.' },
  { q: 'Can I use them for my clients?', a: 'Yes, for your own projects and for client work.' },
];

export type Product = {
  id: string; name: string; metaTitle: string; meta: string; line: string; title: string; lead: string; act: 'point' | 'wave';
  get: [string, string][]; how: [string, string][]; service?: string;
  /* Real customers, confirmed by Nazim on 16 Dec 2026. Keep their words exactly as they are. */
  reviews?: { name: string; role: string; text: string }[];
};
export const FIT = { start: 'https://fit.socialninjas.in/app?mode=signup', look: 'https://fit.socialninjas.in/#library', price: '₹99 for the first month, then ₹399 a month. Cancel anytime in your profile.' };

export const PRODUCTS: Product[] = [
  {
    id: 'fit-ninja', name: 'Fit Ninja', metaTitle: "Fit Ninja: Workout and Food App | Social Ninja's",
    meta: 'Fit Ninja shows you 4,000+ exercises, times your rest, tells you when to lift more and plans your food. ₹99 for the first month.',
    line: 'Our own workout and food app. You can start today.', title: 'Your training, set by set.', act: 'wave',
    lead: 'Fit Ninja shows you the exercise, times your rest, and tells you when you are ready to lift more.',
    get: [
      ['4,000+ exercises', 'Each one shown in a moving picture. Search by muscle or by the equipment you have.'],
      ['A big rest timer', 'It fills the screen and makes a sound. Your phone stays awake while you train.'],
      ['When to add weight', 'You write down your reps. Fit Ninja says when to add 1 to 2.5 kg.'],
      ['A map of your muscles', 'See what you trained and what you forgot.'],
      ['Food plans', 'Calories and protein for your body: Indian vegetarian, non-vegetarian, vegan or keto.'],
      ['On all your devices', 'Your training is saved in your account.'],
    ],
    reviews: [
      { name: 'Sameer Khan', role: 'Competitive Lifter · Mumbai', text: 'The full-screen rest timer and auto weight progression completely changed my sessions. No more looking at the clock or losing focus between heavy sets.' },
      { name: 'Dr. Priya Sharma', role: 'Endurance Athlete · Bengaluru', text: 'The macro calculator and high-protein targets for vegetarian diets are spot on. Everything syncs cleanly across my phone and tablet.' },
      { name: 'Arjun Mehta', role: 'Strength Coach · Delhi', text: 'Cleanest exercise video library I have used. Having 4,000+ animated movements right in the athlete player prevents form breakdown on complex lifts.' },
    ],
    how: [['Pick your goal', 'More muscle, less fat or more strength. With machines, weights or only your body.'], ['Train', 'Open the workout and follow it set by set.'], ['Lift a little more', 'Next time the new weight is already there.'], ['Eat for it', 'Get your daily calories and protein.']],
  },
  {
    id: 'ai-sales-agent', name: 'AI sales assistant', metaTitle: "AI Sales Assistant | Social Ninja's",
    meta: 'An AI assistant that answers new enquiries on your website, WhatsApp and Instagram, asks your questions and books the call. Ask for early access.',
    line: 'Answers new enquiries, asks your questions and books the call. Early access.', title: 'It answers while you are busy.', act: 'point',
    lead: 'The AI assistant replies to new enquiries day and night, asks your questions and books the call into your calendar.',
    get: [
      ['Every place people write to you', 'Your website, WhatsApp, Instagram and your ads.'],
      ['Your questions, your answers', 'It uses the information you approve.'],
      ['Calls in your calendar', 'Google Calendar, Outlook or Calendly.'],
      ['Follow-ups', 'A friendly message on WhatsApp or by email when somebody goes quiet.'],
      ['Saved in your customer list', 'HubSpot, Supabase or your own system.'],
    ],
    reviews: [
      { name: 'Vikram Sethi', role: 'Managing Director · Real Estate Dubai', text: 'We scaled international inquiries without hiring additional night-shift reps. Inbound UAE and US buyers get instant WhatsApp replies and booked slots.' },
      { name: 'Karthik Nair', role: 'EdTech Founder · Bengaluru', text: 'We were losing up to 40% of weekend leads before installing the agent. First month alone it booked 38 qualified student strategy sessions.' },
    ],
    how: [['We prepare it', 'Your questions, your offer and your answers. This takes 7 to 10 days.'], ['We connect it', 'Your messages, your website and your calendar.'], ['It answers', 'It asks, explains and offers a time.'], ['You take over', 'You talk to the people who are ready.']],
    service: 'ai-automation',
  },
  {
    id: 'ad-copy-generator', name: 'AI ad writer', metaTitle: "AI Ad Writer | Social Ninja's",
    meta: 'Headlines, first lines and ad texts for Facebook, Instagram, Google and LinkedIn, in many versions you can test. Ask for early access.',
    line: 'Many versions of an ad text to test. Early access.', title: 'Ten ways to say it.', act: 'wave',
    lead: 'Tell it what you sell and to whom. It writes headlines, first lines and ad texts in many versions, so you can test which one works.',
    get: [
      ['Made for each place', 'Facebook, Instagram, Google, YouTube and LinkedIn.'],
      ['More than 10 ideas each time', 'For people who do not know you yet, and for people who almost bought.'],
      ['Your way of speaking', 'It keeps the tone of your brand.'],
      ['A check against the ad rules', 'So fewer ads are refused.'],
      ['Ready to use', 'Copy the text or save it as a file for your ad account.'],
    ],
    how: [['You describe the offer', 'What you sell, who it is for and what they should do.'], ['It writes', 'Headlines, texts and buttons in many versions.'], ['You test', 'Put the best ones into your ads.'], ['You write more of what works', 'New versions of the winner, before people get tired of it.']],
    service: 'paid-ads',
  },
  {
    id: 'reporting-assistant', name: 'AI ad report', metaTitle: "AI Ad Report | Social Ninja's",
    meta: 'One short report a week about your Facebook, Instagram and Google ads, in plain words. Ask for early access.',
    line: 'One short report a week about your ads, in plain words. Early access.', title: 'Your ads, in plain words.', act: 'point',
    lead: 'Once a week you get one short report about your Facebook, Instagram and Google ads: what worked, what did not, and what to change.',
    get: [
      ['Everything in one place', 'Meta Ads, Google Ads and Google Analytics together.'],
      ['Plain words', 'What changed and why, not only numbers.'],
      ['A warning when something is wrong', 'Costs that jump, tired ads or tracking that stopped.'],
      ['A clean PDF', 'To send to a partner or an investor.'],
    ],
    how: [['You connect your accounts', 'Meta Ads, Google Ads and Google Analytics.'], ['You set your goal', 'What may a new customer cost?'], ['You get the report', 'Every Monday.'], ['You decide', 'Where the money goes next week.']],
    service: 'paid-ads',
  },
];
export const PRODUCTS_META = { title: "AI Products and Fit Ninja | Social Ninja's", description: 'Fit Ninja, our workout and food app, and three AI helpers for your marketing that you can ask for early.' };

export const JOBS_META = { title: "Careers | Social Ninja's", description: "Work with Social Ninja's from anywhere: AI automation, ads, and video and design." };
export const JOBS = [
  { title: 'AI Automation Engineer', where: 'Remote, worldwide. Full-time', text: 'You build the AI assistants that answer on WhatsApp and on websites, and connect them to calendars and databases.' },
  { title: 'Senior Meta Ads Strategist', where: 'Remote, worldwide. Full-time', text: 'You run Facebook and Instagram ads for online shops and high-value services, and watch what is left after costs.' },
  { title: 'Creative Strategist & Motion Designer', where: 'Remote. Full-time', text: 'You make short video ads and carousels, and use the numbers to decide what to make next.' },
];

export const GROWTH_META = { title: "How It All Works Together | Social Ninja's", description: "How Social Ninja's connects videos, ads, AI replies and follow-ups, so people who see you can become customers." };
export const GROWTH: [string, string, string][] = [
  ['People see you', 'We make short videos about your work and post them for you.', 'content-production'],
  ['The right people see you', 'Ads show the best videos to people near you, or to the people you want.', 'paid-ads'],
  ['Every message gets an answer', 'An AI assistant replies day and night and asks your questions.', 'ai-automation'],
  ['The visit is booked', 'It offers the free times and puts the visit in your calendar.', 'ai-appointment-setter'],
  ['Nobody is forgotten', 'People who went quiet get a friendly message.', 'email-whatsapp'],
];

export const PROMO_META = { title: "AI That Answers Your Enquiries | Social Ninja's", description: 'An AI assistant that answers your enquiries on WhatsApp, Instagram and your website, asks your questions and books the call. See a free demo.' };
export const PROMO = {
  get: [
    ['Answers day and night', 'On your website and on WhatsApp, also at night and at the weekend.'],
    ['Asks the right questions', 'So you see who is serious.'],
    ['One list for everything', 'All enquiries from all places, in order.'],
    ['Tells you at once', 'You get a message when somebody is ready to buy.'],
    ['Books and reminds', 'From chat to a call in your calendar.'],
    ['Hands over to a person', 'You see the whole chat, so nobody has to explain twice.'],
  ] as [string, string][],
  how: [
    ['An enquiry comes in', 'From your website, WhatsApp, Instagram or an ad.'],
    ['The AI answers', 'And asks what the person needs and when.'],
    ['It is saved', 'Name, number and wish, in your system.'],
    ['You hear about it', 'Or the call is already booked.'],
  ] as [string, string][],
  who: ['Clinics and health', 'Consultants and coaches', 'Real estate', 'Agencies and services', 'Immigration, tax and law', 'Home services'],
  faq: [
    { q: 'Is this just another chatbot?', a: 'No. It answers, asks questions, follows up, keeps a list and books calls.' },
    { q: 'Will it replace my team?', a: 'No. It does the repeated part, so your team can talk to the people who are ready.' },
    { q: 'Does it work with the tools I have?', a: 'Yes, with WhatsApp, Instagram, customer lists, Google Sheets and calendars.' },
    { q: 'How long does it take to set up?', a: 'Usually 7 to 14 days. It depends on what you need.' },
  ],
};
