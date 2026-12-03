/**
 * Builders for the site's JSON-LD structured data.
 *
 * Everything is linked by stable `@id`s, so the business, the person, and
 * each service are defined once and referenced everywhere else. Prices and
 * FAQs come from offers.ts, the same source the visible pages use, so the
 * markup cannot drift from what visitors see.
 */
import { SiteMeta } from '../siteMeta';
import { serviceAreas } from './locations';
import type { Faq, Offer, Stage } from './offers';

type Json = Record<string, unknown>;

const site = SiteMeta.url;
const linkedin = 'https://www.linkedin.com/in/chriswilcoxson/';
const github = 'https://github.com/slushman';

export const ids = {
  business: `${site}/#business`,
  person: `${site}/#chris`,
  website: `${site}/#website`,
};

const areaServed = () =>
  serviceAreas.map((area) => ({
    '@type': 'City',
    name: area.name,
    containedInPlace: { '@type': 'State', name: 'Missouri' },
  }));

/** Defined on every page. Service-area business: no street address is published. */
export function siteSchema(): Json[] {
  return [
    {
      '@type': 'ProfessionalService',
      '@id': ids.business,
      name: SiteMeta.title,
      url: `${site}/`,
      description: SiteMeta.description,
      image: SiteMeta.image,
      email: SiteMeta.email,
      founder: { '@id': ids.person },
      areaServed: areaServed(),
      knowsAbout: [
        'Local SEO',
        'Google Business Profile',
        'Answer engine optimization',
        'Generative engine optimization',
        'Web design',
        'Google Ads',
        'Customer reviews',
      ],
      sameAs: [linkedin, github],
    },
    {
      '@type': 'Person',
      '@id': ids.person,
      name: 'Chris Wilcoxson',
      jobTitle: 'Founder',
      url: `${site}/about/`,
      image: SiteMeta.image,
      worksFor: { '@id': ids.business },
      homeLocation: { '@type': 'City', name: 'Wentzville' },
      sameAs: [linkedin, github],
    },
    {
      '@type': 'WebSite',
      '@id': ids.website,
      name: SiteMeta.title,
      url: `${site}/`,
      publisher: { '@id': ids.business },
      inLanguage: 'en-US',
    },
  ];
}

export interface Crumb {
  name: string;
  url: string;
}

interface PageOptions {
  url: string;
  name: string;
  description: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  crumbs?: Crumb[];
}

/** A WebPage plus its breadcrumb trail. */
export function pageSchema({ url, name, description, type = 'WebPage', crumbs = [] }: PageOptions): Json[] {
  const page: Json = {
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { '@id': ids.website },
    about: { '@id': ids.business },
    inLanguage: 'en-US',
  };
  if (crumbs.length === 0) return [page];

  page.breadcrumb = { '@id': `${url}#breadcrumb` };
  return [
    page,
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    },
  ];
}

/** Pulls the first dollar amount out of a display price such as "From $2,297/mo". */
function parsePrice(display: string): { price: number; monthly: boolean; yearly: boolean } | null {
  const match = display.match(/\$([\d,]+(?:\.\d+)?)/);
  if (!match) return null;
  return {
    price: Number(match[1].replace(/,/g, '')),
    monthly: /\/\s*mo/i.test(display),
    yearly: /\/\s*yr/i.test(display),
  };
}

function priceOffer(name: string, display: string, description: string, url: string): Json | null {
  const parsed = parsePrice(display);
  if (!parsed) return null;
  return {
    '@type': 'Offer',
    name,
    description,
    url,
    availability: 'https://schema.org/InStock',
    seller: { '@id': ids.business },
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: parsed.price,
      priceCurrency: 'USD',
      ...(parsed.monthly ? { unitCode: 'MON', unitText: 'month' } : {}),
      ...(parsed.yearly ? { unitCode: 'ANN', unitText: 'year' } : {}),
    },
  };
}

/** The entry offer as a Service, with its monthly price and its one-time upfront price. */
export function serviceSchema(offer: Offer, stage: Stage): Json {
  const url = `${site}/services/${stage.slug}/${offer.slug}/`;
  const offers = [
    priceOffer(offer.name, offer.fromPrice, offer.priceDetail, url),
    priceOffer(`${offer.name} setup`, offer.upfrontPrice, offer.priceDetail, url),
    priceOffer(`${offer.name}, paid yearly`, offer.annualPrice, offer.priceDetail, url),
  ];

  return {
    '@type': 'Service',
    '@id': url,
    name: offer.name,
    serviceType: stage.name,
    description: `${offer.tagline} ${offer.includes.join('. ')}.`,
    url,
    provider: { '@id': ids.business },
    areaServed: areaServed(),
    offers: offers.filter(Boolean),
  };
}

/** Question-and-answer markup. Only use it for FAQs that are visible on the page. */
export function faqSchema(faqs: Faq[], url: string): Json {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}
