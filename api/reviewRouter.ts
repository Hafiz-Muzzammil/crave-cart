import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { foods, reviews } from "@db/schema";
import { and, eq } from "drizzle-orm";

export const reviewRouter = createRouter({
  upsert: authedQuery
    .input(
      z.object({
        foodId: z.number().int(),
        rating: z.number().int().min(1).max(5),
        comment: z.string().max(1000).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const food = await db.query.foods.findFirst({ where: eq(foods.id, input.foodId) });
      if (!food) throw new TRPCError({ code: "NOT_FOUND", message: "Food not found." });

      await db
        .insert(reviews)
        .values({
          foodId: input.foodId,
          userId: ctx.user.id,
          rating: input.rating,
          comment: input.comment ?? null,
        })
        .onDuplicateKeyUpdate({
          set: { rating: input.rating, comment: input.comment ?? null },
        });
      return { success: true };
    }),

  delete: authedQuery
    .input(z.object({ foodId: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      await db
        .delete(reviews)
        .where(and(eq(reviews.foodId, input.foodId), eq(reviews.userId, ctx.user.id)));
      return { success: true };
    }),

  mine: authedQuery
    .input(z.object({ foodId: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const row = await db.query.reviews.findFirst({
        where: and(eq(reviews.foodId, input.foodId), eq(reviews.userId, ctx.user.id)),
      });
      return row ?? null;
    }),
});
