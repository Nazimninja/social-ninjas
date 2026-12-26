
/* The parts of the home page most likely to change. The rest of the words are in HomeView.tsx. */

export const BOOKING_URL = 'https://calendly.com/nazim-socialninja/30min';
export const WHATSAPP_URL = 'https://wa.me/918147757479';

/* Nazim's photo. To change it, put a square picture under a new name (about 400 x 400) in public/home-v1/ and write its
   address here. If this is empty the page shows the ninja instead. */
export const FOUNDER_PHOTO = '/home-v1/nazim.webp';

export const FOUNDER = {
  line: "You'll talk to Nazim Pasha",
  about: 'Founder. Based in Bangalore, working with brands worldwide.',
};

export const CALL_STEPS = [
  { title: 'Pick a time', text: '30 minutes, online, free. Tell us what you sell and who buys it.' },
  { title: "Hear what we'd do first", text: "For your business, in plain words. If we're not the right team, we'll say so." },
  { title: 'Decide with the price in front of you', text: 'We talk it through first. Then you get a price, and you know what you pay for before you say yes.' },
];

export const FAQ: { q: string; a: string }[] = [
  { q: 'Do you work in my country?', a: 'Yes. We are based in Bangalore, India, and work online with businesses all over the world.' },
  { q: 'What does it cost?', a: 'It depends on what you hand over, so we talk it through on the call and give you a price after it, before you decide. The smallest start is four Reels for $200.' },
  { q: 'Do I have to be on camera?', a: 'No. Send clips of your work and your place, and we can build the video around those.' },
  { q: "What if the AI doesn't know the answer?", a: 'It stops and hands the chat to a person on your team.' },
  { q: 'Will I get the same results as the car dealer?', a: "We can't promise that, and be careful with anyone who does. Your market, offer and budget are different. On the call we'll tell you what we think is realistic." },
];
