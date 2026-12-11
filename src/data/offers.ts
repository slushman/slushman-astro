/**
 * Slushman Digital's three-step plan: Get found. Get chosen. Get them back.
 *
 * One entry offer, the Local Visibility Plan, has its own page and a public
 * price. Everything else is something I might recommend after we talk, so it
 * appears on its step page with no price. Retired prices are saved in
 * docs/retired-offer-pricing.md.
 *
 * Every page that shows a price or a call to action reads it from here, so a
 * change only happens in one place.
 */

import { SiteMeta } from '../siteMeta';

export interface Faq {
  q: string;
  a: string;
  /** Optional link shown under the answer, such as a longer guide. */
  link?: { href: string; label: string };
}

/** The one offer with its own page and a public price. */
export interface Offer {
  id: string;
  /** URL segment: /services/get-found/{slug}/ */
  slug: string;
  /** A plain service name. It is used in menus and headings, so no clever names. */
  name: string;
  tagline: string;
  /** One or two plain sentences on the list pages that make someone want to open the page. */
  teaser: string;
  /** One StoryBrand-style paragraph: the problem, how I guide them, what to expect and when, and the outcome. */
  overview: string;
  /** The ongoing monthly price, e.g. "$297/mo". */
  fromPrice: string;
  /** The one-time upfront price, e.g. "$397". */
  upfrontPrice: string;
  /** Paying for the year up front: 10 months' price, two months free, no upfront fee. Display form, e.g. "$2,970/yr". */
  annualPrice: string;
  /** Plain explanation of what the monthly, upfront, and annual prices each cover. */
  priceDetail: string;
  includes: string[];
  /** Recommended commitment. */
  minimum: string;
  goodFit: string[];
  notFit: string[];
  faqs: Faq[];
  badge?: string;
}

/** A service I might recommend after we talk. It has no price and no page of its own. */
export interface Recommendation {
  id: string;
  name: string;
  description: string;
}

export interface Stage {
  slug: string;
  step: number;
  name: string;
  short: string;
  promise: string;
  problem: string;
  /** Optional StoryBrand block shown under the page header. */
  story?: {
    heading: string;
    empathy: string;
    solution: string;
    benefits: { title: string; text: string }[];
  };
  /** Questions shown at the bottom of the step page. Keep only the ones buyers actually ask at this step. */
  faqs?: Faq[];
  /** Only the first step has one. */
  entryOffer?: Offer;
  recommended: Recommendation[];
}

const entryOfferContent: Offer = {
  id: 'local-visibility-plan',
  slug: 'local-visibility-plan',
  name: 'Local Visibility Plan',
  badge: 'Start here',
  tagline: 'Show up on Google Maps, get more reviews, and give people a reason to pick you.',
  teaser:
    'I tune up your Google Business Profile, ask your past customers for reviews, and keep the reviews coming, so the next person searching picks you.',
  overview:
    'When someone nearby searches for what you do, Google shows a map with three businesses on it. If you’re not one of them, that customer is calling someone else, even if your work is better. You know reviews help, but when you’re busy running the business, asking for them is the first thing to slip. I start by tuning up your Google Business Profile and asking your past customers for reviews right away, which helps Google notice you sooner and lifts your rating. Then I keep it going every month: new review requests after every job, a reply to every review, and a weekly reminder to share a photo or update, so your rating and your spot on the map stay active. New reviews start coming in the first week. Climbing the map usually takes two to three months, and you’ll get a simple monthly report showing the calls, direction requests, and website clicks it’s bringing in. No fake reviews and no long contract, just more of the right people finding you and picking you.',
  fromPrice: '$297/mo',
  upfrontPrice: '$397',
  annualPrice: '$2,970/yr',
  priceDetail:
    '$297/mo covers the ongoing work: review requests, replies, weekly posting reminders, and your monthly report. The one-time $397 upfront covers tuning up your profile and going back to your past customers to ask for reviews right away. Pay for the year up front and you get two months free and no upfront fee: $2,970 for 12 months.',
  includes: [
    'A full tune-up of your Google Business Profile',
    'A review request to your past customers right away, so your profile builds momentum sooner',
    'Automatic review requests after every job or visit, with a follow-up for anyone who does not respond, so you never have to remember to ask',
    'A reply to every review, good or otherwise',
    'A weekly reminder to post a photo or update to your profile, with an idea of what to share, since fresh activity helps your ranking',
    'A monthly report of calls, direction requests, website clicks, and new reviews',
  ],
  minimum: '3 months. Local search takes a little while to move, and this gives it a fair shot.',
  goodFit: [
    'You know you need more reviews, but asking and following up keeps slipping off your to-do list',
    'You have happy customers who have never been asked for a review',
    'You want a small first step before anything bigger',
  ],
  notFit: [
    'You want fake reviews or review "gating". I do not do that, and Google does not like it either',
    'You want me to message people who have never done business with you. Review requests go only to your actual customers',
    'You do not have a physical location or service area',
  ],
  faqs: [
    {
      q: 'How fast will I see results?',
      a: 'Review requests start working the first week. Ranking changes on Google Maps usually show up over two to three months.',
    },
    {
      q: 'Who do you ask for reviews?',
      a: 'Only your actual customers. You give me the list of people who have done business with you, and I ask them. I never contact prospects, and I never buy or write reviews. I also never offer discounts or freebies in exchange for a review, because Google does not allow it.',
    },
    {
      q: 'Can’t I just do this myself?',
      a: 'Yes. A Google Business Profile is free, and you can ask your customers for reviews yourself. What you are paying for is not having to think about it: the asking, the follow-ups, and the replies happen every week without you remembering.',
    },
    {
      q: 'Do I stay in control of my Google profile?',
      a: 'Yes. It is your profile. You add me as a manager so I can work on it, and you can remove me any time.',
    },
    {
      q: 'What do I need to give you?',
      a: 'Manager access to your Google Business Profile, a list of past customers I can ask for reviews, and one conversation so I understand your business. After that, I do the work.',
    },
    {
      q: 'Why does the upfront fee exist?',
      a: 'The one-time $397 covers tuning up your profile and asking your past customers for reviews all at once. Starting there builds up your profile so Google notices you sooner. The monthly $297 then keeps your rating and your spot on the map active. If you pay for the year up front, there is no upfront fee.',
    },
    {
      q: 'What if I pay for the year up front?',
      a: 'You pay $2,970 once, which is 10 months of the monthly price, so you get two months free. There is no upfront fee, because the profile tune-up and the past-customer review requests are included.',
    },
    {
      q: 'What if I forget to ask customers for reviews?',
      a: 'You will not have to remember. That is the most common reason a good business has few reviews: you know you need them, but asking and following up always slips behind the real work. Review requests go out automatically after every job or visit, and anyone who does not respond gets a follow-up.',
    },
    {
      q: 'Do I have to sign a long contract?',
      a: 'No. I recommend running this service for at least 3 months to see results, but there is no long contract.',
    },
    {
      q: 'What is local SEO?',
      a: 'Local SEO (local search engine optimization) is how a business shows up when people nearby search on Google or Google Maps, like "plumber near me" or "best pizza in Wentzville." It is mostly about your Google Business Profile, your reviews, and having your name, address, and phone number match everywhere online. That is exactly what this service covers.',
      link: { href: '/post/what-is-local-seo/', label: 'Read the plain-language guide to local SEO' },
    },
  ],
};

export const stages: Stage[] = [
  {
    slug: 'get-found',
    step: 1,
    name: 'Get found',
    short: 'New customers find you first.',
    promise: 'Show up in search.',
    problem:
      'If you are not in the top few results on Google Maps, you are mostly invisible. People pick from what they see, and they rarely scroll.',
    story: {
      heading: 'Why this is the first step',
      empathy:
        "You do good work, and your customers say so. But when someone nearby searches for what you do, Google shows a short list on a map. If you're not on it, that person never finds out how good you are. That's frustrating, and it isn't your fault. Nobody told you Google would become a second job.",
      solution:
        "That's the part I take care of. I make sure your Google Business Profile has everything Google looks for, keep it active, and ask your happy customers for reviews so you don't have to remember. Better websites and follow-up only matter once people can find you, so this is where we start.",
      benefits: [
        {
          title: 'More calls from people ready to choose',
          text: "Someone searching on a map is often ready to pick a business today. When you're on the list, you get the call.",
        },
        {
          title: 'Trust before the first hello',
          text: 'A complete profile and fresh reviews tell a stranger you are real, local, and open for business.',
        },
        {
          title: 'It works while you are busy',
          text: 'Your profile keeps showing up at night and on weekends, even when marketing is the last thing on your mind.',
        },
      ],
    },
    faqs: [
      {
        q: 'Where should I start?',
        a: 'Most local businesses should start with the Local Visibility Plan. It is the fastest way to show up where people are already looking, and it keeps you from losing the customers who find you. Once that is working, I can tell you what to fix next.',
      },
      {
        q: 'Do you do SEO?',
        a: 'Yes. SEO (search engine optimization) is how you show up when people search Google. For a local business it mostly means a complete Google Business Profile, steady reviews, and a clear website, which is what the Local Visibility Plan and a good website cover. I also write content so AI assistants like ChatGPT can find and understand your business. That is called AEO (answer engine optimization) or GEO (generative engine optimization), which are just newer names for the same idea.',
        link: { href: '/post/what-is-local-seo/', label: 'Read the plain-language guide to local SEO' },
      },
      {
        q: 'How do I get recommended by AI tools like ChatGPT?',
        a: 'No one can promise it, but these tools tend to rely on the same things Google does: a complete Google Business Profile, steady reviews, a website that says plainly what you do and where, and your business name, address, and phone number matching everywhere online. Content that answers the questions your customers ask also gets quoted. That is why both the Local Visibility Plan and content marketing help.',
      },
      {
        q: 'Do reviews really matter?',
        a: 'Yes. Reviews help Google decide who to show, and they help a stranger decide who to call. How many you have, how recent they are, and whether you reply to them all count.',
      },
      {
        q: 'How long does it take to show up on Google?',
        a: 'New reviews can start coming in the first week. Climbing the map usually takes two to three months. Content takes longer, because it builds over time.',
      },
      {
        q: 'Do I need a website to get found?',
        a: 'A good profile and steady reviews can get you found on the map without one. A website helps turn those visitors into calls and bookings, and it is what AI tools read to understand your business. That is step two.',
        link: { href: '/services/get-chosen/', label: 'See step two: Get chosen' },
      },
      {
        q: 'When would I need ads or content on top of this?',
        a: 'Ads get you calls this week while the slower work builds. Content helps people know and trust you before they need you. Once I understand your business, I will tell you whether either one makes sense. They are priced after we talk, because the right size depends on your business.',
      },
    ],
    entryOffer: entryOfferContent,
    recommended: [
      {
        id: 'online-advertising',
        name: 'Online Advertising',
        description:
          'Want calls this week instead of this season? I run ads that put you in front of people already searching for what you do, and I report on the calls they bring in.',
      },
      {
        id: 'content-marketing',
        name: 'Content Marketing',
        description:
          'Helpful articles, posts, and videos that answer the questions your customers ask, so they already know and trust you before they pick up the phone.',
      },
    ],
  },
  {
    slug: 'get-chosen',
    step: 2,
    name: 'Get chosen',
    short: 'Visitors turn into customers.',
    promise: 'Make it easy to choose you.',
    problem:
      "When someone is ready to hire, they pick the business that makes it easy. If your website is confusing, or no one picks up the phone, they go to the next one.",
    story: {
      heading: 'Why this is the second step',
      empathy:
        "You earned that customer through a search, a referral, or a good review, and then lost them in a few seconds. Maybe the website was confusing. Maybe you were on a job and missed the call. The good news is that the hard part is already done. They found you. Now we just make it easy for them to reach you.",
      solution:
        "First, we decide the one clear next step you want people to take. Then I make it easy. I build your website in plain words, set up so Google and AI tools like ChatGPT can find it and recommend you. And I make sure no call or message goes unanswered, even when you're busy.",
      benefits: [
        {
          title: 'More people become customers',
          text: 'When people understand what you do and get a quick answer, more of them call or book instead of moving on.',
        },
        {
          title: 'You look as good as you are',
          text: 'A clear, careful website shows a stranger you are a business they can trust, before they ever talk to you.',
        },
        {
          title: 'No customer goes unanswered',
          text: 'Missed calls get a text right away, and calls and chats can be answered around the clock, so customers do not move on to the next business.',
        },
      ],
    },
    recommended: [
      {
        id: 'website-design',
        name: 'Website Design',
        description:
          'A fast, clear website that tells visitors what you do and what to do next, so more of them call or book.',
      },
      {
        id: 'missed-call-text-back',
        name: 'Missed-Call Text Back',
        description:
          'When you miss a call, the caller gets a text right away, so they do not call the next business on the list.',
      },
      {
        id: 'website-maintenance',
        name: 'Website Maintenance and Hosting',
        description:
          'I handle the hosting, updates, and backups, so your site stays fast and online and you never have to think about it.',
      },
      {
        id: 'ai-receptionist',
        name: 'AI Receptionist and Web Chat',
        description:
          'An AI receptionist answers your calls and website chats around the clock and books appointments, even when you cannot pick up.',
      },
    ],
  },
  {
    slug: 'get-them-back',
    step: 3,
    name: 'Get them back',
    short: 'Customers return and bring friends.',
    promise: 'Keep your customers coming back.',
    problem:
      'You worked hard to win each customer. If you never follow up, they forget about you, and the next time they need you, they call someone else.',
    story: {
      heading: 'Why this is the third step',
      empathy:
        "You're busy doing the work, so following up with past customers is the first thing to slip. It's not that you don't care. There just isn't time. Meanwhile, people who liked your work drift away, and so do people who asked for a quote and never booked. They already know you. They just never heard from you again.",
      solution:
        'First, I find the people worth reaching: past customers and old leads who agreed to hear from you. Then I stay in touch for you with friendly texts, rewards, and offers, so they come back.',
      benefits: [
        {
          title: 'More return visits',
          text: 'Rewards give your regulars a reason to come back a little more often.',
        },
        {
          title: 'Customers you already earned',
          text: 'The people who asked about your services and never booked are still out there. I help turn them into booked jobs.',
        },
        {
          title: 'Regulars who keep choosing you',
          text: 'A friendly check-in keeps you on their mind, so when they need you again, they think of you first.',
        },
      ],
    },
    recommended: [
      {
        id: 'loyalty-program',
        name: 'Loyalty Program',
        description:
          'Rewards, check-ins, and birthday and win-back offers that keep your customers coming back.',
      },
      {
        id: 'win-back-old-leads',
        name: 'Win Back Old Leads',
        description:
          'Remember the people who asked for a quote and then went quiet? I reach back out and turn some of them into booked jobs.',
      },
    ],
  },
];

export const entryOffer: Offer = entryOfferContent;

export const entryOfferUrl = `/services/get-found/${entryOfferContent.slug}/`;

/** The site's call to action, used in the header, hero, closing bands, and step pages. */
export const primaryCta = {
  label: "Let's talk",
  // TODO(Chris): point this at a request form once one exists.
  href: `mailto:${SiteMeta.email}?subject=${encodeURIComponent("Let's talk")}`,
};

/** The call to action on the Local Visibility Plan page. */
export const entryCta = {
  label: 'Get started',
  // TODO(Chris): point this at the GHL sign-up form once one exists.
  href: `mailto:${SiteMeta.email}?subject=${encodeURIComponent('Get started: Local Visibility Plan')}&body=${encodeURIComponent("Hi Chris,\n\nI'd like to get started with the Local Visibility Plan.\n\nMy business: \nMy Google Business Profile link (if I have one): \nBest way to reach me: ")}`,
};

/** The free Google Business Profile check-up. Blog posts can add ?source={slug} so GHL knows where a lead came from. */
export const checkupUrl = '/google-profile-check-up/';
export const checkupCta = {
  label: 'Check your Google profile free',
  href: checkupUrl,
};
