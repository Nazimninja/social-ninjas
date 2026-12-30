/* The words of every /services/<name> page. DetailView.tsx draws them, scripts/prerender.js makes the static pages and the
   search data from the same words. Keep it plain: no results here unless they are in the case study. */
export type Service = {
  id: string; name: string; metaTitle: string; meta: string;
  title: string; lead: string; act?: 'wave' | 'point';
  get: [string, string][]; how: [string, string][]; faq: [string, string][];
  pic: 'film' | 'prints' | 'close'; close: string; also: string[];
};

export const DETAILS: Service[] = [
  {
    id: 'content-production', name: 'Videos and content', metaTitle: "Short Videos and Content for Your Business | Social Ninja's",
    meta: 'You send clips from your phone. We write the ideas, cut the videos and make the pictures for Instagram, YouTube and your ads.',
    title: 'Videos that make people stop and look.', lead: 'You send short clips from your phone. We write the start, cut the video, add words and sound, and make the pictures around it.',
    get: [['Ideas and scripts', 'What to film and what to say, written for your kind of business.'], ['Short videos', 'Cut for Instagram Reels, YouTube Shorts and TikTok, with words on screen.'], ['Carousels and stories', 'Pictures people can swipe through, in your colours.'], ['Ad pictures and videos', 'Different versions to test, so your ads do not get old.']],
    how: [['We look', 'What do people in your field watch and share? That is where we start.'], ['We write', 'You get the ideas and the first lines. You film them on your phone.'], ['We cut', 'Words on screen, music, sound and the right shape for every app.'], ['We post', 'On the days and at the times your people are online.']],
    faq: [['Who owns the videos?', 'You do. All videos, pictures and texts we make for you are yours to use.'], ['How many do we get in a month?', 'Usually 15 to 30 pieces a month: short videos, carousels and ad pictures together. We agree the number on the call.'], ['Will it sound like us?', 'Yes. We start by looking at how you speak and what your business looks like, and write that down as your own style guide.'], ['Do I need a camera?', 'No. A newer phone, daylight and a quiet place are enough.']],
    pic: 'film', close: 'Got clips on your phone?', also: ['social-media', 'instagram-seo', 'paid-ads'],
  },
  {
    id: 'social-media', name: 'Social media management', metaTitle: "Social Media Management | Social Ninja's",
    meta: 'We plan your month, make the posts, write the captions, post them and answer the comments, on every platform you use.',
    title: 'Your page stays busy. You stay at work.', lead: 'We plan your month, make the posts, write the captions, post them and answer the comments.',
    get: [['A monthly plan', 'Topics and dates for the whole month in one calendar.'], ['Posts and captions', 'Reels, carousels and pictures, written the way you speak.'], ['Posting', 'Everything goes out on time, on every platform you use.'], ['Comments', 'We answer comments and questions, and pass on the ones only you can answer.'], ['A report every month', 'How many people saw you, followed you and clicked.']],
    how: [['We look', 'Your page today, and what others in your field do well.'], ['We plan', 'You get the plan for the month. Tell us what does not fit and we change it.'], ['We make and post', 'Texts, pictures and videos, posted when your people are online.'], ['We check', 'At the end of the month we keep what worked and drop the rest.']],
    faq: [['Which platforms do you look after?', 'Instagram, Facebook, LinkedIn, YouTube and X.'], ['How do I know what comes next?', 'You get a plan for the month with topics and dates. If something does not fit, tell us and we change it.'], ['Will it sound like us?', 'Yes. We talk with you and your team at the start and write down how you speak.'], ['Do I still need ads?', 'They do different jobs. Posts help people trust you. Ads help more people find you. Many businesses do both.']],
    pic: 'film', close: 'Tell us about your page.', also: ['content-production', 'instagram-seo', 'ai-automation'],
  },
  {
    id: 'instagram-seo', name: 'Instagram SEO', metaTitle: "Instagram SEO | Get Found in Instagram Search | Social Ninja's",
    meta: 'People search Instagram for what you sell. We write your name, bio, captions and Reels so the right people can find you.',
    title: 'Be found in Instagram search.', lead: 'People type what they need into Instagram: a dentist, a cake, a used car. We write your page so they can find you there.',
    get: [['Your name and bio', 'With the words people really type when they look for you.'], ['Captions people can search', 'Natural sentences, not thirty hashtags.'], ['Reels that explain themselves', 'The right words on screen, in the sound and in the picture description.'], ['Topics for your business', 'A list of what your buyers look for, to post about next.'], ['A report every month', 'How many people found you who did not follow you before.']],
    how: [['We find the words', 'Instagram shows what people search for. We collect the ones your buyers use.'], ['We rewrite your page', 'Name, bio, category and your best older posts.'], ['We write new posts', 'Captions and Reels around those topics.'], ['We check', 'Each month we look at what people found you with.']],
    faq: [['How does Instagram search work?', 'Instagram reads your name, bio, captions, the words on screen and the words you speak. When they match what somebody types, you can show up.'], ['Are hashtags still useful?', 'A little. They help Instagram see the topic. Clear words in your name, bio and captions matter more.'], ['How fast does it work?', 'Changes to your name and bio can show within days. Posts need longer, usually some weeks. Nobody can promise you a certain place.'], ['Does it bring customers?', 'People who search already want something. We make sure they find you and that somebody answers when they write.']],
    pic: 'film', close: 'What should people find you for?', also: ['content-production', 'social-media', 'ai-automation'],
  },
  {
    id: 'paid-ads', name: 'Paid ads', metaTitle: "Instagram, Facebook and Google Ads | Social Ninja's",
    meta: 'We run your ads on Instagram, Facebook and Google. New ads to test, a report every week, and money only on the ones that bring customers.',
    title: 'Ads that bring messages, not just views.', lead: 'We run your ads on Instagram, Facebook and Google. We test new ones, keep the ones that bring customers and stop the rest.',
    get: [['Instagram and Facebook ads', 'From the first idea to the running ad.'], ['Google ads', 'Search, YouTube and Performance Max.'], ['New ads to test', 'Fresh pictures, videos and first lines, because every ad gets old.'], ['The page behind the ad', 'We check where people land and what stops them from writing to you.'], ['A report every week', 'What you spent, how many people wrote, and what one customer cost.']],
    how: [['We check', 'Your old ads, your tracking and what a customer is worth to you.'], ['We test', 'Several different ads with a small part of the budget.'], ['We grow', 'More money on the ads that bring customers. The others stop.'], ['We repeat', 'New ads, better pages, the next test.']],
    faq: [['How fast do I see results?', 'Messages can come in the first days. Testing takes about two to three weeks, and it usually takes 45 to 60 days until the cost settles. It is different for every business.'], ['What budget do I need?', 'We usually suggest at least ₹1,00,000 ($1,500) a month for the ads themselves, so there is enough to learn from.'], ['Do we have to make the ads?', 'No. Send us clips and pictures if you have them. We write, design and cut the ads.'], ['What do you look at?', 'What one customer costs you and what is left after that. Views and clicks alone do not pay your bills.'], ['What does it cost?', 'It depends on how much there is to do. We talk first, then you get a price and decide.']],
    pic: 'prints', close: 'What should your ads bring you?', also: ['meta-ads-audit', 'content-production', 'ai-automation'],
  },
  {
    id: 'meta-ads-audit', name: 'Free Meta ads audit', metaTitle: "Free Meta Ads Audit | Social Ninja's",
    meta: 'Already running ads on Instagram or Facebook? We look at your account for free and tell you the three things to fix first.',
    title: 'Three things to fix first. For free.', lead: 'Already running ads on Instagram or Facebook? We look at your account and tell you where money gets lost and what to change first.', act: 'point',
    get: [['Your account', 'How your campaigns and budgets are set up.'], ['Your ads', 'Which ones people skip and which ones got old, over the last 90 days.'], ['Your tracking', 'Does Meta really see your sales and messages?'], ['Three things to fix', 'In order, with the most useful first.'], ['A recorded video', 'We go through your account and explain it, with a short PDF.']],
    how: [['You let us look', 'View only. We cannot change your ads or see how you pay.'], ['We go through it', 'Your setup, your ads and your tracking.'], ['You get the video', 'With the three things to fix and how to do it.'], ['You decide', 'Fix them yourself, or ask us to do it.']],
    faq: [['Is it really free?', 'Yes. No card and no contract. If you want us to do the work after, we talk about it. If not, you keep the plan.'], ['Do I have to give you a password?', 'No. You give us view-only access in Meta Business. We cannot change anything or see your payment details.'], ['Who is it for?', 'For businesses that spend at least ₹50,000 ($600) a month on Meta ads. With less there is not enough to look at.'], ['What do I get?', 'A video of about 15 to 20 minutes made for you, and a short PDF.']],
    pic: 'prints', close: 'Let us look at your ads.', also: ['paid-ads', 'content-production', 'growth-consulting'],
  },
  {
    id: 'ai-automation', name: 'AI replies', metaTitle: "AI Replies for WhatsApp, Instagram and Your Website | Social Ninja's",
    meta: 'An AI assistant that answers your customers day and night on WhatsApp, Instagram and your website, and passes serious buyers to your team.',
    title: 'Nobody waits for an answer.', lead: 'An AI assistant that answers on WhatsApp, Instagram and your website, day and night. It takes the details and passes them to your team.',
    get: [['Answers from your own information', 'Your prices, times, services and rules. Nothing made up.'], ['The right questions', 'It asks what you would ask: what, when and for which budget.'], ['Every contact saved', 'In your customer list, so nobody gets lost.'], ['A person when it matters', 'If it does not know something, it calls your team.'], ['Follow-ups', 'A friendly message to people who went quiet.']],
    how: [['We collect', 'Your questions, prices, services and what makes a good customer.'], ['We build and test', 'You write to it first and tell us what to change.'], ['We connect it', 'WhatsApp, Instagram, your website and your calendar.'], ['We read along', 'We go through the chats and make the answers better.']],
    faq: [['Can the AI say something wrong?', 'It only answers from the information you approve. If it does not know, it says so and passes the chat to a person. We read the chats and correct it.'], ['How long does it take?', 'Usually 7 to 10 working days from the first call to going live.'], ['Can it book appointments?', 'Yes. It can look into Google Calendar, Calendly or Cal.com and offer the times that are free.'], ['Where does it work?', 'On WhatsApp Business, Instagram messages, your website and email.']],
    pic: 'close', close: 'What do people ask you every day?', also: ['ai-appointment-setter', 'email-whatsapp', 'paid-ads'],
  },
  {
    id: 'ai-appointment-setter', name: 'AI appointment setter', metaTitle: "AI Appointment Setter | Social Ninja's",
    meta: 'An AI assistant that answers new enquiries, asks the right questions and books the visit straight into your calendar, day and night.',
    title: 'The visit is booked before you wake up.', lead: 'The AI assistant answers a new enquiry, asks your questions, offers the free times and books the visit into your calendar.', act: 'point',
    get: [['An answer right away', 'On Instagram, WhatsApp and your website, also at night.'], ['Your questions asked', 'So you know who is coming and what they want.'], ['Booked into your calendar', 'Google Calendar, Outlook, Calendly or Cal.com.'], ['Reminders', 'A message before the visit, so fewer people forget.'], ['Old contacts asked again', 'A polite message to people who wrote to you before.']],
    how: [['We write your questions', 'Who is a good customer, and who should talk to you first?'], ['We build and test', 'We try many different chats before a customer sees it.'], ['We connect it', 'Your messages, your calendar and your customer list.'], ['It goes live', 'We read along and make it better.']],
    faq: [['How does it talk to people?', 'In normal chat messages. It says hello, answers questions, asks yours and offers a time.'], ['What if it does not know the answer?', 'It says so, and your team gets a message to take over.'], ['Do people really show up?', 'It sends an invitation and a reminder the day before and an hour before. That helps, but nobody can promise it.'], ['Does it work with our tools?', 'It works with Google Calendar, Outlook, Calendly, Cal.com, HubSpot, GoHighLevel and Salesforce. Ask us about others.']],
    pic: 'close', close: 'How do you book visits today?', also: ['ai-automation', 'email-whatsapp', 'web-seo'],
  },
  {
    id: 'email-whatsapp', name: 'Email and WhatsApp messages', metaTitle: "WhatsApp and Email Marketing | Social Ninja's",
    meta: 'Messages that go out by themselves: to people who asked and went quiet, and to customers who may want to come again.',
    title: 'The right message, at the right time.', lead: 'Somebody asks and goes quiet. Somebody bought once and never came back. We set up WhatsApp and email messages that go out by themselves.',
    get: [['WhatsApp messages', 'News, offers and reminders through the official WhatsApp Business service.'], ['Email messages', 'A short series for new contacts and for customers.'], ['Follow-ups', 'For a full basket nobody paid for, or a question nobody finished.'], ['One customer list', 'WhatsApp, forms and email in one place.'], ['Set up properly', 'So your messages arrive and do not land in spam.']],
    how: [['We look', 'Where do people go quiet today?'], ['We write', 'Short messages in your own words, not in marketing words.'], ['We connect it', 'WhatsApp, your forms, your shop and your customer list.'], ['We check', 'We keep what people answer and change the rest.']],
    faq: [['Is this allowed on WhatsApp?', 'Yes. We use the official WhatsApp Business service and message templates that Meta has approved, and we only write to people who agreed to it.'], ['Do I need a WhatsApp Business account?', 'Yes, for automatic messages you need the official one. We set it up for your number with you.'], ['How do you stay out of spam?', 'We only write to people who said yes, set up your email address properly and send people only what fits them.']],
    pic: 'close', close: 'Who should hear from you again?', also: ['ai-automation', 'ai-appointment-setter', 'web-seo'],
  },
  {
    id: 'web-seo', name: 'Websites and SEO', metaTitle: "Websites and SEO | Social Ninja's",
    meta: 'A fast, clear website that looks good on a phone, is easy to find on Google and makes it easy to write to you or book.',
    title: 'A website that gets you the call.', lead: 'Fast, clear and made for the phone first. Easy to find on Google, and easy to write to you or book.',
    get: [['Design and build', 'A new website, or your old one made faster and clearer.'], ['A page for each service', 'So people and Google understand what you do.'], ['Google basics', 'Titles, descriptions, speed and the hidden details Google reads.'], ['A clear next step', 'Call, write or book. On every page.'], ['A report every month', 'What people searched for and how many came.']],
    how: [['We check', 'Your website today, how fast it is and what Google sees.'], ['We design', 'You see it on your phone before we build the rest.'], ['We build', 'Fast pages with your own words and pictures.'], ['We look after it', 'We watch how people find you and improve the pages.']],
    faq: [['How long does Google need?', 'Repairs often show within 30 to 45 days. For words many others want too, plan three to six months. Nobody can promise you a place on Google.'], ['Do you build new or repair the old one?', 'Both. We look at it first and tell you which one makes more sense.'], ['Do you look after hosting?', 'Yes. We can host your website on Cloudflare and take care of it.'], ['And AI search?', 'We write your pages so that ChatGPT, Gemini and Perplexity can read them too.']],
    pic: 'close', close: 'What should your website do for you?', also: ['geo-agency', 'ai-automation', 'content-production'],
  },
  {
    id: 'geo-agency', name: 'AI search (GEO)', metaTitle: "AI Search (GEO): Be Easy to Find in ChatGPT and Gemini | Social Ninja's",
    meta: 'More people ask ChatGPT, Gemini or Perplexity instead of Google. We make your business easy for them to read, understand and mention.',
    title: 'What does ChatGPT say about you?', lead: 'More people now ask ChatGPT, Gemini or Perplexity where to go. We make your business easy for them to read, understand and mention.', act: 'point',
    get: [['A check', 'We ask the AI tools what your buyers would ask, and write down what they answer.'], ['Clear facts on your website', 'Who you are, what you do, where and for whom, in a form machines can read.'], ['Pages that answer questions', 'Useful answers in plain words, with real facts.'], ['The same facts everywhere', 'Your profiles, maps and directories should all say the same.'], ['We keep asking', 'And tell you what has changed.']],
    how: [['We ask', 'We test the questions your buyers would type.'], ['We tidy up', 'Your website, your profiles and your facts.'], ['We write', 'Pages that answer the questions nobody answers well yet.'], ['We ask again', 'And see if you are mentioned now.']],
    faq: [['What is GEO?', 'GEO means generative engine optimization: making your business easy to find and mention for AI tools such as ChatGPT, Gemini, Perplexity and Claude.'], ['How is it different from SEO?', 'SEO helps you show up in the list on Google. GEO helps you to be part of the answer an AI gives. Much of the work is the same: clear pages and true facts.'], ['How long does it take?', 'Tools that search the web can notice changes within some weeks. Others take much longer. Nobody can promise that you will be mentioned.'], ['How do you know if it works?', 'We ask the same questions again and write down how often you are mentioned and what is said.']],
    pic: 'close', close: 'Let us ask it together.', also: ['web-seo', 'content-production', 'growth-consulting'],
  },
  {
    id: 'growth-consulting', name: 'Marketing advice', metaTitle: "Marketing Advice and a 90-Day Plan | Social Ninja's",
    meta: 'Have your own team? We look at your marketing and sales, find what holds you back and write a clear 90-day plan with you.',
    title: 'A clear plan for the next 90 days.', lead: 'You have your own team and want a second pair of eyes. We look at your marketing, find what holds you back and write the plan with you.',
    get: [['A full check', 'Ads, website, messages and how fast you answer.'], ['Your numbers explained', 'What a customer costs you and what they bring.'], ['A 90-day plan', 'What to do first, what can wait and who does it.'], ['A call every week', 'We look at what was done and what comes next.'], ['Everything written down', 'So your team can go on without us.']],
    how: [['We look at the numbers', 'Sales, ads and where people leave.'], ['We find the leak', 'Usually it is one or two things, not ten.'], ['We write the plan', 'Step by step, for 90 days.'], ['We stay with you', 'A weekly call until it runs.']],
    faq: [['Who is it for?', 'For owners and marketing teams with a running business, usually from ₹25 lakh ($30,000) in sales a month, who want a clear next step.'], ['What is in the plan?', 'Where to spend, what to post, what to repair on your website, how to follow up, and the numbers to watch each week.'], ['How often do we talk?', 'Once a week for 60 minutes. In between you can write to us on WhatsApp or Slack.']],
    pic: 'close', close: 'Where are you stuck?', also: ['paid-ads', 'web-seo', 'meta-ads-audit'],
  },
];
