/* The seven rooms of the ninja's house on the home page: what is said in each, and the moments in its film.
   The films are made by film-source/v6 (README there) and lie in public/home-v4/. When one changes, use a new folder name
   here, in public/_headers and in public/_routes.json. The chat is an example. The result is a real one (case study). */
export const HOUSE = '/home-v4';

export type Room = {
  id: string; num?: string; title: string; text: string; points?: [string, string]; link?: [string, string];
  light?: boolean; /* white words */ alt: string;
};

export const ROOMS: Room[] = [
  { id: 'lobby', title: "You're good at your work. We make sure people know.", text: "Social Ninja's is one team for your videos, your ads, your replies and your website. People see you, write to you and book. Come down, we'll show you each floor.", alt: 'The cloth ninja leans on a round reception desk. A board on the wall lists the floors: videos, ads, AI replies, websites.' },
  { id: 'video', num: '1. Videos', title: "One second. That's all you get.", text: 'Then the thumb moves on. We write the first line, tell you what to film on your phone, cut it and post it.', points: ['Ideas and scripts for your business', "You don't have to be on camera"], link: ['/services/content-production', 'See how we make videos'], alt: 'The ninja holds a film clapper in a small studio. A phone on a tripod films a blue coffee cup and the finished clip hangs on the wall.' },
  { id: 'ads', num: '2. Ads', title: "Likes don't pay rent. Messages do.", text: 'We put your best videos in front of the people you want, on Instagram, Facebook and Google.', points: ['Money moves to the ads that bring messages', 'New ads to test before the old ones wear out'], link: ['/services/paid-ads', 'See how we run ads'], light: true, alt: 'The ninja holds a throwing star in front of a wooden wall with ten phones. Each phone shows a different example ad.' },
  { id: 'replies', num: '3. AI replies', title: "You're asleep. Your bookings aren't.", text: 'People write at eleven at night. If nobody answers, they ask the next shop. Your AI assistant answers right away.', points: ['Your own prices, times and rules', 'Calls your team when a person is needed'], link: ['/services/ai-automation', 'See how AI replies work'], light: true, alt: 'A closed shop at night. The ninja answers messages on a glowing phone on the counter.' },
  { id: 'web', num: '4. Website', title: 'A pretty website is nice. One that gets you booked is better.', text: 'We build it fast, clear and for the phone first. Every page leads to one thing: call, write or book.', points: ['Set up so Google can read it', 'A book button people really find'], alt: 'The ninja stands with crossed arms next to a website he has built from blocks on a workbench.' },
  { id: 'result', title: 'luxury cars sold in the first 3 months, for one car dealer.', text: 'We made the videos and set up the AI that answers. An average month on their Instagram, before us and with us:', link: ['/case-studies', 'Read how we did it'], light: true, alt: 'The ninja rests his hand on a lever on a dark blue stage. Behind him twelve model cars stand in a lit cabinet.' },
  { id: 'call', title: 'Take a seat. The first 30 minutes are free.', text: "Tell us about your business. We tell you what we would do first. If we're not the right team, we say that too.", alt: 'The ninja rests his hand on a blue armchair in a warm, sunny corner with two cups of coffee.' },
];

/* the example chat of the night room */
export const NIGHT = ['Hi, are you open tomorrow?', 'Yes, from 10. Want a time?', 'Around 11 please', 'Booked for 11:15. See you!'];

export const NUMBERS: [string, string, string][] = [['People reached', '8,100', '43,500'], ['Views', '12,000', '82,400'], ['Shares', '33', '293']];

/* seconds in the film `in` of a room: when each message comes, when each car arrives */
export const TIMES = { msg: [2.04, 2.96, 3.88, 4.80], cars: 2.70, car: .185 };
