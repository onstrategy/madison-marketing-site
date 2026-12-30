import { describe, expect, it } from "vitest";
import { clientStories } from "../content/client-stories/collection";
import { CLIENT_PLACES, MAP_REGIONS } from "../prototypes/client-stories/client-places";
import { MAP_HEIGHT, MAP_WIDTH, projectToMap } from "../prototypes/client-stories/us-map";

const listedIds = clientStories.filter((story) => !story.unlisted).map((story) => story.id);

describe("Client Stories map", () => {
  it("has exactly one place for every story on the listing, and links no others", () => {
    const placed = CLIENT_PLACES.flatMap((place) => (place.storyId ? [place.storyId] : []));
    expect([...placed].sort()).toEqual([...listedIds].sort());
  });

  it("keeps every client in exactly one region", () => {
    const names = MAP_REGIONS.flatMap((region) => region.clients.map((client) => client.name));
    expect([...names].sort()).toEqual(CLIENT_PLACES.map((place) => place.name).sort());
    expect(new Set(names).size).toBe(names.length);
  });

  it("places clients inside the drawing", () => {
    for (const place of CLIENT_PLACES) {
      const { x, y } = projectToMap(place.lat, place.lng);
      expect(x, place.name).toBeGreaterThan(0);
      expect(x, place.name).toBeLessThan(MAP_WIDTH);
      expect(y, place.name).toBeGreaterThan(0);
      expect(y, place.name).toBeLessThan(MAP_HEIGHT);
    }
  });
});
