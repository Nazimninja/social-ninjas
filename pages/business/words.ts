/* The words of the five business pages (/clinic-marketing and so on). BusinessView.tsx draws them, scripts/prerender.js makes
   the static pages, search data and sitemap from the same words. `id` is the film in pages/home/demos.ts. To add a business:
   its film first (see demos.ts), then its four stills (README.md here), then its words here and a route in App.tsx.
   Keep it plain, and promise no results. */
export type Business = {
  id: string; path: string; name: string; who: string; metaTitle: string; meta: string;
  title: string; lead: string;
  show: [string, string][]; // four stills: what we do
  ideas: string[]; asks: [string, string][]; stops: string;
  faq: [string, string][]; close: string; read: [string, string];
};

export const BUSINESSES: Business[] = [
  {
    id: 'clinic', path: 'clinic-marketing', name: 'Clinics', who: 'your clinic', metaTitle: "Clinic Marketing: Videos, Ads and AI Replies | Social Ninja's",
    meta: 'Marketing for dental, skin and aesthetic clinics. We make your videos, run your ads and answer messages with AI, so more people book a first visit.',
    title: 'Clinic marketing for the empty hours.', lead: 'For dental, skin and aesthetic clinics, anywhere in the world.',
    show: [
      ['We show the first visit', 'New patients are nervous. A short video of your room, your team and the first steps takes that away.'],
      ['People near you see it', 'On Instagram, Facebook and Google, only where people can really come to you.'],
      ['AI answers the first questions', 'Free times, directions, how to prepare. It never gives medical advice. That stays with you.'],
      ['The visit is in your calendar', 'With a reminder the day before, so fewer people forget.'],
    ],
    ideas: ['What happens in your first ten minutes here', 'Does it hurt? The doctor answers', 'Three questions to ask any clinic', 'A morning with our team'],
    asks: [['Do you have a free time on Saturday?', 'Yes. 10:30 or 2:15?'], ['How long does a first visit take?', 'About 40 minutes.'], ['Where can I park?', 'Behind the building. Here is the map.']],
    stops: 'Symptoms, medicine, pain or a complaint. Then it says so and calls your team.',
    faq: [
      ['Can you show before and after pictures?', 'Only with the written yes of the patient, and only where the rules allow it. Many countries and ad platforms limit them, so we also make videos that work without them.'],
      ['Will the AI talk about treatments?', 'It repeats the facts you give it, such as times, prices and how to prepare. It does not judge a problem or suggest a treatment.'],
      ['Do my patients have to be in the videos?', 'No. Your team, your rooms and simple answers are enough.'],
      ['We already have a booking system. Does it still work?', 'Often we can connect the assistant to it. Tell us the name on the call and we check it before you decide.'],
      ['Do you work with small clinics?', 'Yes. One doctor and one chair is enough to start.'],
    ],
    close: 'Which hours are empty in your clinic?', read: ['/blog/instagram-seo-how-to-rank-on-instagram-search', 'How to show up in Instagram search'],
  },
  {
    id: 'car', path: 'car-dealer-marketing', name: 'Car dealers', who: 'your showroom', metaTitle: "Car Dealer Marketing: Videos, Ads, AI | Social Ninja's",
    meta: 'Marketing for car dealers. We turn every car into videos, bring in local buyers with ads, and answer every message with AI, day and night.',
    title: 'Car dealer marketing that starts with the car.', lead: 'Every car on your lot can be a video, an ad and a conversation.',
    show: [
      ['We make a video of every car', 'You film it with your phone. We cut the walk around, the sound and the details people zoom in on.'],
      ['Buyers near you see it', 'Ads for people who can come and look, and who look for this kind of car.'],
      ['AI answers with the right car', 'Is it still there? Which year? How many kilometres? It answers from your own list of cars.'],
      ['Serious buyers come to see it', 'It asks for a name and a number, offers a time and passes them to your team.'],
    ],
    ideas: ['Same price, two very different cars', 'Five things to check before you buy used', 'The sound of a cold start', 'The moment somebody gets their keys'],
    asks: [['Is the white car still for sale?', 'Yes. Want to drive it?'], ['How many owners did it have?', 'One. I can send you the papers.'], ['Do you take my old car?', 'Yes. Which model and year is it?']],
    stops: 'Your last price, loans or a trade-in value. Then a person in your team takes over.',
    faq: [
      ['Have you done this for a car dealer?', 'Yes. In the first three months with us, one dealer sold 12 luxury cars to people who came from our videos and the AI replies. The numbers are on our results page. Your market is different, so we cannot promise the same.'],
      ['How does the AI know which cars I have?', 'It reads your list of cars. When a car is sold and you take it off the list, it stops offering it.'],
      ['Who films the cars?', 'You or your team, with a phone. We tell you which clips we need. It takes a few minutes for each car.'],
      ['Does it work for normal cars too?', 'Yes. People ask the same questions about a small family car: is it there, what does it cost, when can I see it.'],
      ['Can you also post to car websites?', 'Tell us on the call which ones you use. It depends on the website.'],
    ],
    close: 'Which car should be sold this month?', read: ['/case-studies', 'See the numbers of a car dealer'],
  },
  {
    id: 'restaurant', path: 'restaurant-marketing', name: 'Restaurants', who: 'your restaurant', metaTitle: "Restaurant Marketing: Videos, Ads, AI | Social Ninja's",
    meta: 'Marketing for restaurants and cafes. We film your food, show it to people nearby and let AI answer table requests, even during the dinner rush.',
    title: 'Restaurant marketing that makes people hungry.', lead: 'For restaurants, cafes and bars that want more full tables, also on a Tuesday.',
    show: [
      ['We make people hungry', 'The steam, the knife, the first bite. You film it in your kitchen, we cut it.'],
      ['People nearby see it', 'In the hours when they decide where to eat, and close enough to come tonight.'],
      ['AI takes the table requests', 'While your team carries plates, it answers: free tables, opening hours, the menu.'],
      ['The table is booked', 'With name, time and number of guests, where your team can see it.'],
    ],
    ideas: ['The dish people order twice', 'What the kitchen eats after closing', 'From the market to your plate in 20 seconds', 'New on the menu, and why'],
    asks: [['A table for two on Saturday?', 'Yes. 7:30 or 8:15?'], ['Do you have vegan dishes?', 'Yes, six. Here is the menu.'], ['Can I bring my dog?', 'Yes, outside. Shall I note it?']],
    stops: 'Allergies, big groups or a complaint. Then it calls a person, because these need one.',
    faq: [
      ['We have no time to film.', 'A few short clips a week are enough. We send you a small list, and somebody in the kitchen films them with a phone.'],
      ['Can it fill quiet days?', 'Nobody can promise full tables. But we can put your ads and posts on the days you need, instead of on Saturday when you are full anyway.'],
      ['Does the AI know our menu?', 'Yes, you give it to us and tell us when it changes. For allergies it always calls a person.'],
      ['Do you work with delivery too?', 'Yes. Then the ads and posts lead to your order page and not to a table.'],
      ['We use a booking tool already.', 'Tell us which one. Often we can connect it. If not, the assistant sends people to your booking page.'],
    ],
    close: 'Which evening should be full?', read: ['/blog/how-to-create-whatsapp-link', 'How to take table requests on WhatsApp'],
  },
  {
    id: 'salon', path: 'salon-marketing', name: 'Salons', who: 'your salon', metaTitle: "Salon Marketing: Reels, Ads, AI Bookings | Social Ninja's",
    meta: 'Marketing for hair, nail and beauty salons. We turn your work into Reels, show them to people nearby and let AI book the chair while you cut.',
    title: 'Salon marketing that keeps your chairs busy.', lead: 'For hair, nail and beauty salons. Your hands are busy, so we do the rest.',
    show: [
      ['We show your best work', 'One minute with your phone after a good cut is enough. We make the Reel.'],
      ['People near you see it', 'People who live or work close by and like the style you do.'],
      ['AI answers while you work', 'Prices, free times, how long a colour takes. You do not have to put the scissors down.'],
      ['The chair is booked', 'It offers a free time, writes it down and sends a reminder.'],
    ],
    ideas: ['From grown out to fresh in 15 seconds', 'What to say to get the cut you want', 'Which colour lasts longest?', 'The mistake people make at home'],
    asks: [['Can I get a haircut on Saturday?', 'Yes. 11:30 or 1:45?'], ['What does a colour cost?', 'It starts at the price on our list. How long is your hair?'], ['Is Mia working on Friday?', 'Yes, from ten. Shall I book you?']],
    stops: 'Skin reactions, big colour changes or somebody who is unhappy. Then it calls you.',
    faq: [
      ['My customers do not want to be filmed.', 'Then we show hair, hands and tools, never a face. Always ask first and film only people who say yes.'],
      ['I work alone. Is it too much?', 'No, that is when it helps most. Nobody else can answer the phone while you cut.'],
      ['Can people book with one person in the team?', 'Yes, if your calendar has one for each person.'],
      ['How many Reels do we need?', 'Two or three good ones a week are a fine start. We agree the number on the call.'],
      ['Can we try it first?', 'Yes. The smallest start is four Reels from your phone clips for $200.'],
    ],
    close: 'Who should sit in your chair next?', read: ['/samples', 'Try us with four Reels'],
  },
  {
    id: 'realestate', path: 'real-estate-marketing', name: 'Real estate', who: 'your listings', metaTitle: "Real Estate Marketing: Videos, Ads, AI | Social Ninja's",
    meta: 'Marketing for real estate agents and builders. We make videos of your homes, find buyers with ads and let AI answer and book the viewings.',
    title: 'Real estate marketing that opens doors.', lead: 'For agents, agencies and builders who want viewings, not just clicks.',
    show: [
      ['We make the home a story', 'You walk through it with your phone. We cut it so people feel how it is to live there.'],
      ['Buyers see it', 'In the city, or in another country if that is where your buyers are.'],
      ['AI answers and asks back', 'Price, size, street. And then: when do you want to move, and what is your budget?'],
      ['The viewing is booked', 'You meet people who already know the price and the place.'],
    ],
    ideas: ['What this price buys you in three areas', 'Would you live here? One home in 20 seconds', 'Five things to check at a viewing', 'The view at six in the morning'],
    asks: [['Can I see this home on Saturday?', 'Yes. 10:30 or 3:15?'], ['How big is the garden?', '120 square metres. Here is the plan.'], ['Is there a school close by?', 'Yes, a ten minute walk. Shall I send the map?']],
    stops: 'Offers, contracts, loans or anything legal. Then you take over.',
    faq: [
      ['Can the ads pick exactly who sees a home?', 'Not everything. In some countries, such as the United States, housing ads may not choose people by age, gender or postcode. So the video has to do more of the work, and we plan for that.'],
      ['Do I need a drone and a camera team?', 'No. A newer phone, daylight and a slow walk are enough for most homes. For a very special one we tell you if a pro is worth it.'],
      ['Can you sell a home faster?', 'We cannot promise that. We can bring more of the right people to see it and make sure each one gets an answer.'],
      ['What if a home is sold?', 'You take it off the list, and the assistant offers similar homes instead.'],
      ['Do you work with buyers in other countries?', 'Yes. The assistant can answer in several languages, and at night, when it is daytime for them.'],
    ],
    close: 'Which door should we open first?', read: ['/blog/meta-ads-agency-pricing-india-2026', 'What do agencies charge for ads? Our guide'],
  },
];
