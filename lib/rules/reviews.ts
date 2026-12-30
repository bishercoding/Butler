import type { Rating, Review } from "../data/types.ts";

/** Average stars by butler id. Butlers without reviews are left out. */
export function averageRatings(reviews: Review[]): Partial<Record<string, Rating>> {
  const stars: Record<string, number[]> = {};
  for (const review of reviews) (stars[review.butlerId] ??= []).push(review.stars);
  return Object.fromEntries(
    Object.entries(stars).map(([id, list]) => [
      id,
      { average: list.reduce((sum, value) => sum + value, 0) / list.length, count: list.length },
    ]),
  );
}
