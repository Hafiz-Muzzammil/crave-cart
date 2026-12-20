import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { categories, foods, reviews } from "@db/schema";
import { and, asc, avg, count, desc, eq, like, sql } from "drizzle-orm";

type RatingAgg = { avg: number; count: number };

async function getRatingMap(): Promise<Map<number, RatingAgg>> {
  const db = getDb();
  const rows = await db
    .select({
      foodId: reviews.foodId,
      avgRating: avg(reviews.rating),
      reviewCount: count(reviews.id),
    })
    .from(reviews)
    .groupBy(reviews.foodId);
  const map = new Map<number, RatingAgg>();
  for (const r of rows) {
    map.set(r.foodId, {
      avg: r.avgRating ? Math.round(Number(r.avgRating) * 10) / 10 : 0,
      count: r.reviewCount,
    });
  }
  return map;
}

function withRating<T extends { id: number }>(food: T, map: Map<number, RatingAgg>) {
  const agg = map.get(food.id);
  return { ...food, rating: agg?.avg ?? 0, reviewCount: agg?.count ?? 0 };
}

export const menuRouter = createRouter({
  categories: publicQuery.query(async () => {
    const db = getDb();
    const cats = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder));
    const counts = await db
      .select({ categoryId: foods.categoryId, n: count(foods.id) })
      .from(foods)
      .where(eq(foods.isAvailable, true))
      .groupBy(foods.categoryId);
    const countMap = new Map(counts.map((c) => [c.categoryId, c.n]));
    return cats.map((c) => ({ ...c, foodCount: countMap.get(c.id) ?? 0 }));
  }),

  foods: publicQuery
    .input(
      z
        .object({
          categorySlug: z.string().optional(),
          search: z.string().optional(),
          vegOnly: z.boolean().optional(),
          featured: z.boolean().optional(),
          sort: z.enum(["popular", "price_asc", "price_desc", "rating", "newest"]).optional(),
          limit: z.number().int().min(1).max(100).optional(),
        })
        .optional(),
    )
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = [eq(foods.isAvailable, true)];

      if (input?.categorySlug) {
        const cat = await db.query.categories.findFirst({
          where: eq(categories.slug, input.categorySlug),
        });
        if (!cat) return [];
        conditions.push(eq(foods.categoryId, cat.id));
      }
      if (input?.search) {
        conditions.push(like(foods.name, `%${input.search}%`));
      }
      if (input?.vegOnly) {
        conditions.push(eq(foods.isVeg, true));
      }
      if (input?.featured) {
        conditions.push(eq(foods.isFeatured, true));
      }

      let orderBy;
      switch (input?.sort) {
        case "price_asc":
          orderBy = asc(foods.price);
          break;
        case "price_desc":
          orderBy = desc(foods.price);
          break;
        case "newest":
          orderBy = desc(foods.createdAt);
          break;
        default:
          orderBy = asc(foods.id);
      }

      const rows = await db
        .select()
        .from(foods)
        .where(and(...conditions))
        .orderBy(orderBy)
        .limit(input?.limit ?? 100);

      const ratingMap = await getRatingMap();
      let result = rows.map((f) => withRating(f, ratingMap));

      if (input?.sort === "rating") {
        result = result.sort((a, b) => b.rating - a.rating);
      } else if (input?.sort === "popular") {
        result = result.sort((a, b) => b.reviewCount - a.reviewCount);
      }
      return result;
    }),

  foodById: publicQuery
    .input(z.object({ id: z.number().int() }))
    .query(async ({ input }) => {
      const db = getDb();
      const food = await db.query.foods.findFirst({
        where: eq(foods.id, input.id),
        with: { category: true },
      });
      if (!food) return null;

      const reviewRows = await db.query.reviews.findMany({
        where: eq(reviews.foodId, input.id),
        orderBy: desc(reviews.createdAt),
        with: { user: { columns: { name: true } } },
      });
      const foodReviews = reviewRows.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        userId: r.userId,
        userName: r.user?.name ?? "Foodie",
      }));

      const dist = [0, 0, 0, 0, 0];
      let sum = 0;
      for (const r of foodReviews) {
        dist[r.rating - 1]++;
        sum += r.rating;
      }
      const avgRating = foodReviews.length
        ? Math.round((sum / foodReviews.length) * 10) / 10
        : 0;

      const relatedRows = await db
        .select()
        .from(foods)
        .where(
          and(
            eq(foods.categoryId, food.categoryId),
            eq(foods.isAvailable, true),
            sql`${foods.id} != ${input.id}`,
          ),
        )
        .limit(4);

      const ratingMap = await getRatingMap();

      return {
        ...food,
        rating: avgRating,
        reviewCount: foodReviews.length,
        ratingDist: dist,
        reviews: foodReviews,
        related: relatedRows.map((f) => withRating(f, ratingMap)),
      };
    }),
});
