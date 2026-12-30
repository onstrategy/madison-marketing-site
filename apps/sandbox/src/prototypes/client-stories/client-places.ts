import { clientStories } from "../../content/client-stories/collection";
import { projectToMap } from "./us-map";

// Where the clients on the Client Stories map are. Only clients already named in
// public on this site belong here: a published story or announcement, or a logo
// on the homepage. Neighbors share a region, because at map scale the Bay Area's
// clients would otherwise be one pile of overlapping dots.
//
// To add a client: one line with its name, coordinates and region. `storyId`
// links it to its story; every story on the listing must have a place here
// (checked by __tests__/client-places.test.ts).

const REGION_LABELS = {
  "bay-area": "Bay Area, California",
  "central-valley": "Central Valley, California",
  "southern-california": "Southern California",
  "northern-nevada": "Northern Nevada",
  utah: "Utah",
  colorado: "Colorado",
  texas: "Dallas–Fort Worth, Texas",
  minnesota: "Minnesota",
  wisconsin: "Wisconsin",
  ohio: "Ohio",
  "north-carolina": "North Carolina",
  "southwest-florida": "Southwest Florida",
  "southeast-florida": "Southeast Florida",
} as const;

type RegionId = keyof typeof REGION_LABELS;

interface ClientPlace {
  name: string;
  lat: number;
  lng: number;
  region: RegionId;
  storyId?: string;
}

export const CLIENT_PLACES: ClientPlace[] = [
  { name: "Town of Los Altos Hills", lat: 37.38, lng: -122.14, region: "bay-area", storyId: "los-altos-hills" },
  { name: "City of Milpitas", lat: 37.43, lng: -121.9, region: "bay-area", storyId: "milpitas-pilot" },
  { name: "City of Newark", lat: 37.53, lng: -122.04, region: "bay-area", storyId: "newark-california-kicks-off-madison-ai" },
  { name: "City of Los Altos", lat: 37.39, lng: -122.11, region: "bay-area" },
  { name: "City of San Leandro", lat: 37.73, lng: -122.16, region: "bay-area" },
  { name: "City of Sunnyvale", lat: 37.37, lng: -122.04, region: "bay-area" },
  { name: "Valley Water", lat: 37.25, lng: -121.87, region: "bay-area" },

  { name: "City of Fresno", lat: 36.74, lng: -119.79, region: "central-valley" },

  { name: "City of Corona", lat: 33.88, lng: -117.57, region: "southern-california", storyId: "city-of-corona" },
  { name: "Culver City", lat: 34.02, lng: -118.4, region: "southern-california", storyId: "culver-city-partners-with-madison-ai" },
  { name: "City of Indian Wells", lat: 33.72, lng: -116.34, region: "southern-california", storyId: "indian-wells-implements-madison-ai" },
  { name: "Las Virgenes Municipal Water District", lat: 34.14, lng: -118.66, region: "southern-california", storyId: "lvmwd" },
  { name: "Western Riverside Council of Governments", lat: 33.98, lng: -117.38, region: "southern-california", storyId: "wrcog-client-story" },
  { name: "City of Beverly Hills", lat: 34.07, lng: -118.4, region: "southern-california" },
  { name: "City of Pasadena", lat: 34.15, lng: -118.14, region: "southern-california" },

  { name: "Washoe County", lat: 39.53, lng: -119.81, region: "northern-nevada", storyId: "washoe-county" },
  { name: "Carson City", lat: 39.16, lng: -119.77, region: "northern-nevada", storyId: "carson-city-client-story" },
  { name: "City of Reno", lat: 39.53, lng: -119.81, region: "northern-nevada" },
  { name: "City of Fernley", lat: 39.61, lng: -119.25, region: "northern-nevada" },
  { name: "Northern Nevada Public Health", lat: 39.53, lng: -119.79, region: "northern-nevada" },
  { name: "Reno Tahoe", lat: 39.51, lng: -119.8, region: "northern-nevada" },

  { name: "Herriman City", lat: 40.51, lng: -112.03, region: "utah", storyId: "herriman-city-implements-madison-ai" },

  { name: "City of Aspen", lat: 39.19, lng: -106.82, region: "colorado", storyId: "the-city-of-aspen-co-taps-madison-ai" },
  { name: "City of Castle Pines", lat: 39.47, lng: -104.89, region: "colorado", storyId: "madison-ai-for-the-city-of-castle-pines" },
  { name: "City of Golden", lat: 39.76, lng: -105.22, region: "colorado" },
  { name: "Pitkin County", lat: 39.19, lng: -106.82, region: "colorado" },

  { name: "Town of Addison", lat: 32.96, lng: -96.83, region: "texas", storyId: "addison-success-story" },
  { name: "City of Grand Prairie", lat: 32.75, lng: -97.0, region: "texas", storyId: "welcoming-the-city-of-grand-prairie-texas" },

  { name: "City of Chanhassen", lat: 44.86, lng: -93.53, region: "minnesota", storyId: "chanhassen-success-story" },
  { name: "Village of DeForest", lat: 43.25, lng: -89.34, region: "wisconsin", storyId: "deforest-partners-with-madison-ai" },

  { name: "City of Centerville", lat: 39.63, lng: -84.16, region: "ohio", storyId: "city-of-centerville-oh-partners-with-madison-ai" },
  { name: "City of Dublin", lat: 40.1, lng: -83.11, region: "ohio", storyId: "city-of-dublin-launches-madison-ai" },

  { name: "Surry County", lat: 36.39, lng: -80.72, region: "north-carolina" },
  { name: "Town of Fort Myers Beach", lat: 26.45, lng: -81.95, region: "southwest-florida", storyId: "town-of-fort-myers-beach-taps-madison-ai" },
  { name: "Cooper City", lat: 26.06, lng: -80.27, region: "southeast-florida", storyId: "cooper-city-launches-pilot-program" },
];

export interface MapRegion {
  id: string;
  label: string;
  /** Center of the region's clients, in map units. */
  x: number;
  y: number;
  clients: { name: string; href?: string }[];
}

function storyHref(storyId: string | undefined): string | undefined {
  const story = clientStories.find((entry) => entry.id === storyId);
  return story && !story.unlisted ? story.path : undefined;
}

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Regions from west to east, the order they pop up in. */
export const MAP_REGIONS: MapRegion[] = [...new Set(CLIENT_PLACES.map((place) => place.region))]
  .map((id) => {
    const places = CLIENT_PLACES.filter((place) => place.region === id);
    const points = places.map((place) => projectToMap(place.lat, place.lng));
    return {
      id,
      label: REGION_LABELS[id],
      x: average(points.map((point) => point.x)),
      y: average(points.map((point) => point.y)),
      clients: places.map((place) => ({ name: place.name, href: storyHref(place.storyId) })),
    };
  })
  .sort((a, b) => a.x - b.x);
