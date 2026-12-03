/**
 * The towns Slushman Digital serves. Schema markup reads this list for
 * `areaServed`, and future location pages should generate from it too.
 */
export interface ServiceArea {
  slug: string;
  /** The official name, used in structured data. */
  name: string;
  county: string;
}

export const serviceAreas: ServiceArea[] = [
  { slug: 'wentzville', name: 'Wentzville', county: 'St. Charles County' },
  { slug: 'lake-saint-louis', name: 'Lake Saint Louis', county: 'St. Charles County' },
  { slug: 'ofallon', name: "O'Fallon", county: 'St. Charles County' },
  { slug: 'troy', name: 'Troy', county: 'Lincoln County' },
  { slug: 'wright-city', name: 'Wright City', county: 'Warren County' },
  { slug: 'warrenton', name: 'Warrenton', county: 'Warren County' },
];
