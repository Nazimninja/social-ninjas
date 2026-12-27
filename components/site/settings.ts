
/* The parts of the public pages most likely to change. The other words are in each page's View file. */

export const BOOKING_URL = 'https://calendly.com/nazim-socialninja/30min';
export const WHATSAPP_URL = 'https://wa.me/918147757479';
export const EMAIL = 'info@socialninjas.in';

/* Pictures and the font live here and are cached for a year: when a picture changes, use a new folder name (home-v3)
   here, in site.css, in public/_headers and in public/_routes.json. */
export const PICS = '/home-v2';

/* When the first screen uses its tall pictures. The same words are in pages/home/home.css. */
export const TALL = '(max-width:760px), (max-width:1100px) and (orientation:portrait)';

/* Nazim's photo. To change it, put a square picture under a new name (about 400 x 400) in public/home-v2/. */
export const FOUNDER_PHOTO = `${PICS}/nazim.webp`;

export const FOUNDER = {
  line: 'You talk to Nazim Pasha',
  about: 'Founder of Social Ninja\'s. He takes these calls himself.',
};

export const CALL_STEPS = [
  { title: 'Pick a time', text: '30 minutes, online and free.' },
  { title: 'Tell us about your business', text: "We say what we would do first, in plain words. If we are not the right team, we say that too." },
  { title: 'Get your price after the call', text: 'We talk it through first. Then you get a price, and you decide.' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'Do you work in my country?', a: 'Yes. We are based in Bangalore, India, and work online with businesses all over the world.' },
  { q: 'What does it cost?', a: 'It depends on the work. We talk about it on the free call, then we give you a price. The smallest start is four Reels for $200.' },
  { q: 'Do I have to be on camera?', a: 'No. Film your work and your place with your phone. We make the video from that.' },
  { q: "What if the AI doesn't know the answer?", a: 'It stops, and a person in your team takes over.' },
  { q: 'Will I get the same results as the car dealer?', a: "We can't promise that. Your market, your offer and your budget are different. On the call we tell you what we think is realistic." },
];

/* The addresses /services/<name> in the new look. The words are in pages/services/detail.ts */
export const SERVICE_PAGES = ['content-production', 'social-media', 'instagram-seo', 'paid-ads', 'meta-ads-audit', 'ai-automation', 'ai-appointment-setter', 'email-whatsapp', 'web-seo', 'geo-agency', 'growth-consulting'];
