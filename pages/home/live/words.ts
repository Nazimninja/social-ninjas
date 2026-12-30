/* Words of the live part "Put your name on it". Everything here is an example. {n} becomes the name the visitor types.
   The pictures are in public/turn-1/<id>-00..24.webp (made with orbit.py in social-ninjas-home/source-v5). */
export const TURN = '/turn-1', ANGLES = 25;

export type Live = {
  id: string; name: string; sample: string; /* the name while the field is empty */
  lines: [string, string, string]; /* first lines of the Reel */
  ad: string; go: string; /* the ad's text and its button */
  site: string; about: string; /* the website's headline and one line */
  what: string; /* what is booked: "Your visit" */
  times: string[]; hello: string; asks: string[];
  answers: [RegExp, string][];
};

export const DAYS = ['Thursday', 'Friday', 'Saturday'];

export const LIVES: Live[] = [
  { id: 'clinic', name: 'Clinic', sample: 'Your clinic',
    lines: ['Nervous about your first visit? Watch this.', 'What really happens in the first 10 minutes.', 'Three questions to ask before any treatment.'],
    ad: 'First visit? We explain every step before we start.', go: 'Ask for a time', site: 'Good skin starts with a good talk.', about: 'Tell us what bothers you. We take it from there.', what: 'Your visit',
    times: ['10:30', '2:15', '5:00'], hello: 'Hi! This is {n}. How can we help?', asks: ['Are you free on Saturday?', 'Does it hurt?', 'What does it cost?'],
    answers: [[/hurt|pain|safe|nervous|scared/i, 'Most people feel very little. The doctor explains each step before we start. Shall I find you a time?']] },
  { id: 'car', name: 'Car dealer', sample: 'Your showroom',
    lines: ['This one will not stay here long.', 'Three things to check before you buy a used car.', 'One owner. Come and hear it start.'],
    ad: 'Just in. Come and drive it this week.', go: 'Book a test drive', site: 'Find it. Drive it. Take it home.', about: 'Every car on our floor, with the full story.', what: 'Your test drive',
    times: ['11:00', '1:30', '4:00'], hello: 'Hi! This is {n}. Which car do you like?', asks: ['Is the white car still for sale?', 'Can I drive it on Saturday?', 'What does it cost?'],
    answers: [[/sale|sold|available|still|white/i, 'Yes, the white one is still here. Would you like to drive it?'], [/finance|loan|exchange|trade/i, 'Someone from our team will go through that with you. Shall I book a test drive first?']] },
  { id: 'restaurant', name: 'Restaurant', sample: 'Your restaurant',
    lines: ['You have walked past this place. Stop next time.', 'The dish people come back for.', 'Table for two, no phone call needed.'],
    ad: 'New on the menu this week. Two seats left by the window.', go: 'Book a table', site: 'Come hungry. Stay late.', about: 'Fresh pasta, made here every morning.', what: 'Your table for two',
    times: ['7:00', '7:30', '8:15'], hello: 'Hi! This is {n}. Would you like a table?', asks: ['A table for two on Saturday?', 'Do you have vegetarian food?', 'Where are you?'],
    answers: [[/veg|vegan|allerg|gluten|menu|food/i, 'Yes, we have vegetarian dishes every day. Shall I keep a table for you?']] },
  { id: 'salon', name: 'Salon', sample: 'Your salon',
    lines: ['Watch this until the last cut.', 'What to tell your hairdresser, word for word.', 'From "just a trim" to this.'],
    ad: 'New look before the weekend? We have a chair for you.', go: 'Pick a time', site: 'Sit down. We do the rest.', about: 'Cuts and colour by people who listen first.', what: 'Your haircut',
    times: ['11:30', '1:45', '4:30'], hello: 'Hi! This is {n}. What would you like to do with your hair?', asks: ['Can I get a haircut on Saturday?', 'Do you do colour?', 'What does it cost?'],
    answers: [[/colou?r|dye|blonde|highlight/i, 'Yes, we do colour. We look at your hair together first. Shall I find you a time?']] },
  { id: 'realestate', name: 'Real estate', sample: 'Your agency',
    lines: ['Wait until you see behind this door.', 'What this home is like at 7 in the morning.', 'Three things buyers always miss.'],
    ad: 'Open this week. Come and see it before the weekend.', go: 'Book a viewing', site: 'The door is open.', about: 'Homes we would show our own family.', what: 'Your viewing',
    times: ['10:30', '12:00', '3:15'], hello: 'Hi! This is {n}. Are you looking for a home?', asks: ['Can I see this home on Saturday?', 'Is it still for sale?', 'What does it cost?'],
    answers: [[/sale|sold|available|still/i, 'Yes, it is still for sale. Would you like to see it?']] },
];

/* The small example brain of the chat. It is not the real AI: it knows a few words, runs only in the visitor's browser and
   sends nothing anywhere. Whatever it does not know goes to a person, as we promise on the site. */
export type Turn = { text: string; day?: string; time?: string; offer?: boolean };
export function answer(b: Live, name: string, said: string, day: string): Turn {
  const s = said.toLowerCase(), has = (r: RegExp) => r.test(s);
  const d = DAYS.find(x => s.includes(x.toLowerCase())) ?? day;
  const num = s.match(/\b(\d{1,2})(?:[:.](\d{2}))?\b/), t = num && b.times.find(x => x === `${num[1]}:${num[2] ?? '00'}` || (!num[2] && x.split(':')[0] === num[1]));
  if (t) return { text: `Done. ${b.what} is booked for ${d} at ${t}. See you at ${name}!`, day: d, time: t };
  const own = b.answers.find(([r]) => has(r));
  if (/monday|tuesday|wednesday|sunday|tomorrow|today|tonight/.test(s)) return { text: `In this example I can see Thursday, Friday and Saturday. ${d}: ${list(b.times)}?`, day: d, offer: true };
  if (has(/cost|price|how much|charge|fee|expensive|\$|₹/)) return { text: 'That depends on what you need, so I will not guess. Someone from the team tells you the price first. Shall I keep a time for you?', offer: true };
  if (has(/where|address|location|parking|far|directions/)) return { text: `I can send you the map and the parking. Shall I book a time first?`, offer: true };
  if (has(/open|hours|close/)) return { text: `This week we have ${list(b.times)} on ${d}. Does one of these fit?`, day: d, offer: true };
  if (own) return { text: own[1], offer: true };
  if (has(/thursday|friday|saturday|free|book|table|time|appointment|visit|drive|haircut|see|yes|sure|ok|please/)) return { text: `Yes, on ${d} we have ${list(b.times)}. Which one?`, day: d, offer: true };
  if (has(/^(hi|hey|hello|good (morning|evening))/)) return { text: `Hello! Would you like to book a time at ${name}?`, offer: true };
  if (has(/robot|ai\b|human|real person|bot/)) return { text: `I am the AI that answers for ${name}. If you want a person, just say so and I call one.`, offer: false };
  if (has(/thank/)) return { text: 'You are welcome!' };
  return { text: `Good question. I do not know that for sure, so I will ask a person at ${name} to answer you here.` };
}
const list = (t: string[]) => `${t.slice(0, -1).join(', ')} or ${t[t.length - 1]}`;
