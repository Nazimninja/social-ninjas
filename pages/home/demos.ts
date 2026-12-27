/* The businesses a visitor can pick on the first screen. To add one: render its film (film-source/v5/README.md), put the
   files in public/home-v3/ and add it to DEMOS. Nothing else has to change. Every name and message is an example.
   `at` are the moments in the film, in seconds: each step begins, each message is sent, the film ends. */
export const FILMS = '/home-v3';

export type Demo = { id: string; name: string; your: string; steps: [string, string, string, string]; chat: [string, string, string, string]; alt: string };

export const AT = { steps: [3.3, 5.5, 6.8, 9.3], chat: [6.9, 7.85, 8.65, 9.45], chatEnd: 10.1, done: 12.9 };

export const JOBS = ['Videos', 'Ads', 'AI replies', 'Websites'];

export const DEMOS: Demo[] = [
  {
    id: 'clinic', name: 'Clinic', your: 'your clinic',
    steps: ['We make your video.', 'People near you see it.', 'AI answers their messages.', 'Your week fills up.'],
    chat: ['Is Saturday free for a facial?', 'Yes. 10:30 or 2:15?', '10:30 please', 'Booked for Saturday.'],
    alt: 'The cloth ninja in a small clinic with a treatment chair. The phone shows an answered message and the bookings board is almost full.',
  },
  {
    id: 'car', name: 'Car dealer', your: 'your showroom',
    steps: ['We film your car.', 'Buyers near you see it.', 'AI answers their messages.', 'Test drives fill your week.'],
    chat: ['Is the white car still for sale?', 'Yes. Want to drive it?', 'Saturday at 11?', 'Booked for Saturday.'],
    alt: 'The cloth ninja in front of a white car. The phone shows an answered message and the bookings board is almost full.',
  },
  {
    id: 'restaurant', name: 'Restaurant', your: 'your restaurant',
    steps: ['We film your food.', 'People near you see it.', 'AI answers their messages.', 'Your tables fill up.'],
    chat: ['Table for two on Saturday?', 'Yes. 7:30 or 8:15?', '8:15 please', 'Booked for Saturday.'],
    alt: 'The cloth ninja next to a set table for two. The phone shows an answered message and the bookings board is almost full.',
  },
  {
    id: 'salon', name: 'Salon', your: 'your salon',
    steps: ['We film your work.', 'People near you see it.', 'AI answers their messages.', 'Your chairs fill up.'],
    chat: ['Can I get a haircut on Saturday?', 'Yes. 11:30 or 1:45?', '1:45 please', 'Booked for Saturday.'],
    alt: 'The cloth ninja in a small salon with a white chair and a mirror with lights. The phone shows an answered message and the bookings board is almost full.',
  },
  {
    id: 'realestate', name: 'Real estate', your: 'your listing',
    steps: ['We film your homes.', 'Buyers near you see them.', 'AI answers their messages.', 'Viewings fill your week.'],
    chat: ['Can I see this home on Saturday?', 'Yes. 10:30 or 3:15?', '3:15 please', 'Booked for Saturday.'],
    alt: 'The cloth ninja in front of a small brick home with an open blue door and a for sale sign. The phone shows an answered message and the bookings board is almost full.',
  },
];
