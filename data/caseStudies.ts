import { CaseStudy } from '../types';

export const caseStudies: CaseStudy[] = [
    {
        id: 7,
        slug: "luxury-car-dealer",
        client: "A Luxury Car Dealer",
        logo: "",
        category: "Automotive",
        industry: "Pre-Owned Luxury Cars",
        location: "India",
        timeline: "90 Days (Aug–Oct 2026)",
        servicesUsed: [
            "Short-Form Reels (Content Engine)",
            "Automated Multi-Platform Publishing",
            "AI Enquiry Assistant (DMs & Comments)",
            "Meta Lead Ads"
        ],
        mainMetric: "12",
        metricLabel: "Luxury Cars Sold in 90 Days",
        secondaryMetrics: [
            { label: "Monthly Instagram Reach", value: "5.4x" },
            { label: "Monthly Views", value: "6.9x" },
            { label: "Monthly Shares", value: "8.9x" },
            { label: "Verified Lead Cost", value: "~$0.41" }
        ],
        image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200",
        clientBackground: "An independent dealer of pre-owned luxury cars in India. The dealer asked us not to publish its name, so this case study is anonymous. Every number comes from the dealer's own Instagram insights and Meta Ads Manager.",
        challenge: "Before working with us, the dealer posted to Instagram 4 to 7 times a month and reached about 8,100 accounts a month. Earlier ad campaigns hadn't built a steady flow of buyers. Enquiries arrived as scattered DMs and comments across Instagram, Facebook and YouTube, with no single list of who had asked about which car.",
        solution: "We built a daily short-form content engine, automated publishing to every platform, put an AI assistant on every DM and comment so no buyer waits, and added Meta lead ads that collect a verified phone number, budget and buying timeline.",
        whatWeDid: [
            {
                step: "01",
                title: "A Daily Reels Engine",
                description: "We moved the account to short-form Reels: delivery-day moments, walkarounds, 'same price, two very different cars' comparisons and buyer-education explainers, each opening on a hook built for the first second. Posting went from about 5 to about 26 a month."
            },
            {
                step: "02",
                title: "One-Click Publishing",
                description: "The team drops a video into a shared folder. Our publisher posts it at full quality to Instagram, Facebook and YouTube on schedule, with no manual uploads."
            },
            {
                step: "03",
                title: "AI Enquiry Assistant",
                description: "An AI assistant answers DMs and comments on all three platforms around the clock in the customer's language. It collects name and mobile number, sends details of the exact car from the live stock list, and hands serious buyers (price talks, visits, trade-ins) to the sales team at once. Every morning the owner gets one report of every enquiry from the last 24 hours, sorted by who to call first."
            },
            {
                step: "04",
                title: "Verified Lead Ads",
                description: "A Meta campaign at about $3.40 a day, aimed at luxury-car intenders within 80 km of the city. We tested WhatsApp chats (64 at about $0.22 each) against an instant form, then switched to an SMS-verified form asking for brand, budget and timeline, because the chats were cheap but not serious buyers. The form delivered 31 verified leads at about $0.41 each."
            }
        ],
        detailedResults: [
            {
                metric: "Cars Sold",
                before: "—",
                after: "12 in 90 days",
                impact: "From enquiries our content and AI assistant brought in"
            },
            {
                metric: "Instagram Accounts Reached (per month)",
                before: "8,100",
                after: "43,500",
                impact: "5.4x monthly reach"
            },
            {
                metric: "Instagram Views (per month)",
                before: "12,000",
                after: "82,400",
                impact: "6.9x monthly views"
            },
            {
                metric: "Shares (per month)",
                before: "33",
                after: "293",
                impact: "8.9x more shares a month"
            }
        ],
        keyTakeaways: [
            "Consistency plus hooks wins reach: daily Reels built around stories, comparisons and delivery moments gave 5x the monthly reach.",
            "Cheap leads are not the goal: we accepted a higher cost per lead to get buyers with a verified number, a budget and a timeline.",
            "Speed sells cars: luxury buyers enquire at night and on weekends, so answering in seconds and passing hot buyers to a human straight away is where the AI assistant pays for itself."
        ],
        tags: ["Instagram Reels", "AI Assistant", "Meta Lead Ads", "Automotive", "Local Business"],
        publishedAt: "2026-12-11",
        updatedAt: "2026-12-11",
        relatedService: {
            name: "AI Automation & Lead Systems",
            path: "/services/ai-automation"
        }
    },
    {
        id: 8,
        slug: "sample-playbook-d2c-skincare",
        isSample: true,
        client: "A D2C Skincare Brand",
        logo: "",
        category: "Sample Playbook",
        industry: "D2C Beauty & Skincare",
        timeline: "90-Day Plan",
        servicesUsed: [
            "Paid Ads (Meta & Google)",
            "Creative Studio (UGC & Reels)",
            "Performance Marketing"
        ],
        mainMetric: "90",
        metricLabel: "Day Paid-Ads Playbook for D2C Skincare",
        secondaryMetrics: [
            { label: "New ad creatives / week", value: "10–15" },
            { label: "Hooks tested per ad", value: "3" },
            { label: "Budget on cold audiences", value: "~70%" },
            { label: "Weekly report", value: "Every Monday" }
        ],
        image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=1200",
        clientBackground: "This is a sample playbook, not a client result. It shows how we would approach a small D2C skincare brand that sells on its own Shopify store, has happy repeat customers, and wants paid ads to start paying for themselves.",
        challenge: "The typical picture we see: a brand spends on Meta ads but barely breaks even, runs the same polished product photos for weeks until they stop working, and has tracking gaps (no Conversions API), so Meta can't tell which ads actually sell.",
        solution: "We would fix three things in order: a steady supply of new, real-looking video ads; a simple campaign structure that lets Meta find buyers; and tracking that reports every sale back to Meta.",
        whatWeDid: [
            {
                step: "01",
                title: "Weekly UGC & hook testing",
                description: "Produce 10–15 short UGC-style reels a week across three formats: problem and fix, ingredient breakdown, and honest 14-day diaries. Each ad gets three different opening hooks so we learn fast which angle sells."
            },
            {
                step: "02",
                title: "A simpler campaign structure",
                description: "Move from many small ad sets to one Advantage+ Shopping campaign. Roughly 70% of budget tests proven hooks on new audiences, 20% retargets visitors with product ads, and 10% protects brand searches on Google."
            },
            {
                step: "03",
                title: "Fix the tracking",
                description: "Set up Meta Conversions API (server-side tracking) alongside the pixel so sales blocked by iOS privacy or ad blockers still reach Meta, and the algorithm learns from real purchases."
            },
            {
                step: "04",
                title: "Raise order value",
                description: "Send ad traffic to bundle pages (for example a 3-step routine) instead of single products, and add a one-click add-on at checkout, so each customer is worth more and ads can afford to bid higher."
            }
        ],
        keyTakeaways: [
            "Creative does the targeting now: fresh hooks every week matter more than detailed interest targeting.",
            "Good tracking is a growth lever: Meta optimises for what it can see, so missing sales mean worse ads.",
            "Order value decides how far you can scale: bundles and add-ons let you spend more per customer profitably."
        ],
        tags: ["Sample Playbook", "Meta Ads", "UGC Creatives", "D2C Skincare", "Conversions API"],
        publishedAt: "2026-12-11",
        updatedAt: "2026-12-11",
        relatedService: {
            name: "Performance Marketing & Paid Ads",
            path: "/services/paid-ads"
        }
    },
    {
        id: 9,
        slug: "sample-playbook-restaurant",
        isSample: true,
        client: "A Local Restaurant",
        logo: "",
        category: "Sample Playbook",
        industry: "Restaurants & Cloud Kitchens",
        timeline: "60-Day Plan",
        servicesUsed: [
            "Instagram SEO & Organic Growth",
            "Creative Studio (Short-Form Reels)",
            "Local Search Optimization"
        ],
        mainMetric: "60",
        metricLabel: "Day Organic Growth Playbook for Restaurants",
        secondaryMetrics: [
            { label: "Reels per week", value: "4–5" },
            { label: "Local food creators", value: "8–12" },
            { label: "Direct-order channel", value: "WhatsApp" },
            { label: "Ad spend needed", value: "Optional" }
        ],
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&q=80&w=1200",
        clientBackground: "This is a sample playbook, not a client result. It shows how we would grow a restaurant or cloud kitchen with great food and good ratings that depends on delivery apps and has a quiet Instagram account.",
        challenge: "The typical picture: delivery apps take 25–30% commission on every order, Instagram posts are flyers that nobody shares, and there is no way for regulars to order directly. A new branch opening makes it urgent.",
        solution: "We would make the restaurant easy to find on Instagram, post food videos people actually share, use local food creators around the launch, and give customers a direct WhatsApp ordering option.",
        whatWeDid: [
            {
                step: "01",
                title: "Instagram search setup",
                description: "Rewrite the bio, name field, captions and alt-text around what locals search for, such as 'best biryani near me' or the neighbourhood name, so the account shows up in Instagram search."
            },
            {
                step: "02",
                title: "Food reels people share",
                description: "Shoot short sensory reels: lids coming off pots, steam, slow pours, the chef's view. These get shown to non-followers far more than flyers or offers do."
            },
            {
                step: "03",
                title: "Local creator launch",
                description: "Invite 8–12 local food creators to a tasting before a launch so their reels go out in the same week, instead of paying one big lifestyle influencer."
            },
            {
                step: "04",
                title: "Direct WhatsApp ordering",
                description: "Put QR codes on packaging and the Instagram link into a WhatsApp ordering flow with a small direct-order perk, so repeat customers order without the app commission."
            }
        ],
        keyTakeaways: [
            "Food sells on feel: sensory video beats graphic posts for reach.",
            "Instagram is a search engine: locals search it for where to eat, so the profile has to match those searches.",
            "Own your regulars: a direct ordering channel protects margin when app commissions rise."
        ],
        tags: ["Sample Playbook", "Instagram SEO", "Reels Production", "Restaurants", "WhatsApp Ordering"],
        publishedAt: "2026-12-11",
        updatedAt: "2026-12-11",
        relatedService: {
            name: "Instagram SEO & Discovery",
            path: "/services/instagram-seo"
        }
    }
];
