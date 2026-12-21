import { IMAGE_ORIGIN, type NewClient } from "./core";

// Clients the newsletter can welcome in one pick: those with an announcement
// page on the site. `file` is the logo's name on the email image host, made by
// prototypes/newsletter-email/generate-images.mjs. A client who isn't here yet
// can still be added in the builder by pasting a link to their logo.

const client = (name: string, file: string, path: string): NewClient => ({
  name,
  logoUrl: `${IMAGE_ORIGIN}client-${file}.png`,
  url: `https://madisonai.com/${path}/`,
});

/** Most recently announced first. */
export const CLIENT_PRESETS: NewClient[] = [
  client("Village of DeForest, WI", "deforest", "deforest-partners-with-madison-ai"),
  client("City of Centerville, OH", "centerville", "city-of-centerville-oh-partners-with-madison-ai"),
  client("City of Newark, CA", "newark", "newark-california-kicks-off-madison-ai"),
  client("City of Indian Wells, CA", "indian-wells", "indian-wells-implements-madison-ai"),
  client("City of Grand Prairie, TX", "prairie", "welcoming-the-city-of-grand-prairie-texas"),
  client("City of Castle Pines, CO", "castle-pines", "madison-ai-for-the-city-of-castle-pines"),
  client("Herriman City, UT", "herriman", "herriman-city-implements-madison-ai"),
  client("Town of Fort Myers Beach, FL", "fort-myers-beach", "town-of-fort-myers-beach-taps-madison-ai"),
  client("Cooper City, FL", "cooper-city", "cooper-city-launches-pilot-program"),
  client("Culver City, CA", "culver-city", "culver-city-partners-with-madison-ai"),
  client("City of Newport Beach, CA", "newport-beach", "newport-beach-pilots-ai-assistant"),
  client("City of Dublin, OH", "dublin", "city-of-dublin-launches-madison-ai"),
  client("City of Aspen, CO", "aspen", "the-city-of-aspen-co-taps-madison-ai"),
  client("City of Milpitas, CA", "milpitas", "milpitas-pilot"),
];
