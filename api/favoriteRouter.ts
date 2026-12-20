import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { favorites, reviews } from "@db/schema";
import { and, avg, count, eq, inArray } from "drizzle-orm";

export const favoriteRouter = createRouter({
  ids: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const rows = await db
      .select({ foodId: favorites.foodId })
      .from(favorites)
      .where(eq(favorites.userId, ctx.user.id));
    return rows.map((r) => r.foodId);
  }),

  list: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const favs = await db.query.favorites.findMany({
      where: eq(favorites.userId, ctx.user.id),
      with: { food: true },
    });
    const foodIds = favs.map((f) => f.foodId);
    if (foodIds.length === 0) return [];

    const aggs = await db
      .select({
        foodId: reviews.foodId,
        avgRating: avg(reviews.rating),
        reviewCount: count(reviews.id),
      })
      .from(reviews)
      .where(inArray(reviews.foodId, foodIds))
      .groupBy(reviews.foodId);
    const map = new Map(aggs.map((a) => [a.foodId, a]));

    return favs
      .filter((f) => f.food)
      .map((f) => {
        const agg = map.get(f.foodId);
        return {
          ...f.food!,
          rating: agg?.avgRating ? Math.round(Number(agg.avgRating) * 10) / 10 : 0,
          reviewCount: agg?.reviewCount ?? 0,
        };
      });
  }),

  toggle: authedQuery
    .input(z.object({ foodId: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const existing = await db.query.favorites.findFirst({
        where: and(
          eq(favorites.userId, ctx.user.id),
          eq(favorites.foodId, input.foodId),
        ),
      });
      if (existing) {
        await db.delete(favorites).where(eq(favorites.id, existing.id));
        return { favorited: false };
      }
      await db.insert(favorites).values({ userId: ctx.user.id, foodId: input.foodId });
      return { favorited: true };
    }),
});
