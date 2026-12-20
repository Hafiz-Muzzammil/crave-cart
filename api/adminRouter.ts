import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { categories, coupons, favorites, foods, orderItems, orders, reviews, users } from "@db/schema";
import { avg, count, desc, eq, sum } from "drizzle-orm";

const foodInput = z.object({
  categoryId: z.number().int(),
  name: z.string().min(2).max(200),
  description: z.string().min(10).max(2000),
  price: z.number().min(0.5).max(500),
  image: z.string().url().max(1000),
  isVeg: z.boolean(),
  isFeatured: z.boolean(),
  isAvailable: z.boolean(),
  prepTime: z.number().int().min(1).max(180),
  calories: z.number().int().min(0).max(5000),
  spicyLevel: z.number().int().min(0).max(3),
});

export const adminRouter = createRouter({
  stats: adminQuery.query(async () => {
    const db = getDb();
    const [orderAgg] = await db
      .select({ revenue: sum(orders.total), totalOrders: count(orders.id) })
      .from(orders);
    const [userAgg] = await db.select({ n: count(users.id) }).from(users);
    const [foodAgg] = await db.select({ n: count(foods.id) }).from(foods);
    const [reviewAgg] = await db
      .select({ n: count(reviews.id), avgRating: avg(reviews.rating) })
      .from(reviews);

    const statusRows = await db
      .select({ status: orders.status, n: count(orders.id) })
      .from(orders)
      .groupBy(orders.status);

    const recentOrders = await db.query.orders.findMany({
      orderBy: desc(orders.createdAt),
      limit: 6,
      with: { items: true, user: { columns: { name: true } } },
    });

    // Top foods by order volume
    const topRows = await db
      .select({
        foodId: orderItems.foodId,
        name: orderItems.name,
        qty: sum(orderItems.quantity),
      })
      .from(orderItems)
      .groupBy(orderItems.foodId, orderItems.name)
      .orderBy(desc(sum(orderItems.quantity)))
      .limit(5);

    const revenue = orderAgg?.revenue ? Number(orderAgg.revenue) : 0;
    const totalOrders = orderAgg?.totalOrders ?? 0;
    return {
      revenue,
      totalOrders,
      totalUsers: userAgg?.n ?? 0,
      totalFoods: foodAgg?.n ?? 0,
      totalReviews: reviewAgg?.n ?? 0,
      avgRating: reviewAgg?.avgRating ? Math.round(Number(reviewAgg.avgRating) * 10) / 10 : 0,
      avgOrderValue: totalOrders ? Math.round((revenue / totalOrders) * 100) / 100 : 0,
      ordersByStatus: Object.fromEntries(statusRows.map((r) => [r.status, r.n])),
      recentOrders,
      topFoods: topRows.map((t) => ({ ...t, qty: Number(t.qty ?? 0) })),
    };
  }),

  orders: adminQuery
    .input(z.object({ status: z.string().optional() }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const rows = await db.query.orders.findMany({
        orderBy: desc(orders.createdAt),
        limit: 100,
        with: { items: true, user: { columns: { name: true, email: true } } },
      });
      if (input?.status && input.status !== "all") {
        return rows.filter((o) => o.status === input.status);
      }
      return rows;
    }),

  updateOrderStatus: adminQuery
    .input(
      z.object({
        id: z.number().int(),
        status: z.enum(["placed", "preparing", "out_for_delivery", "delivered", "cancelled"]),
      }),
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(orders)
        .set({ status: input.status, statusUpdatedAt: new Date() })
        .where(eq(orders.id, input.id));
      return { success: true };
    }),

  foods: adminQuery.query(async () => {
    const db = getDb();
    return db.query.foods.findMany({
      orderBy: desc(foods.id),
      with: { category: true },
    });
  }),

  createFood: adminQuery.input(foodInput).mutation(async ({ input }) => {
    const db = getDb();
    const [row] = await db.insert(foods).values(input).$returningId();
    return { id: row.id };
  }),

  updateFood: adminQuery
    .input(z.object({ id: z.number().int(), data: foodInput }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(foods).set(input.data).where(eq(foods.id, input.id));
      return { success: true };
    }),

  toggleFoodAvailability: adminQuery
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const food = await db.query.foods.findFirst({ where: eq(foods.id, input.id) });
      if (!food) throw new TRPCError({ code: "NOT_FOUND", message: "Food not found." });
      await db
        .update(foods)
        .set({ isAvailable: !food.isAvailable })
        .where(eq(foods.id, input.id));
      return { success: true, isAvailable: !food.isAvailable };
    }),

  deleteFood: adminQuery
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.transaction(async (tx) => {
        await tx.delete(reviews).where(eq(reviews.foodId, input.id));
        await tx.delete(favorites).where(eq(favorites.foodId, input.id));
        await tx.delete(foods).where(eq(foods.id, input.id));
      });
      return { success: true };
    }),

  users: adminQuery.query(async () => {
    const db = getDb();
    const rows = await db.select().from(users).orderBy(desc(users.createdAt)).limit(200);
    return rows;
  }),

  categories: adminQuery.query(async () => {
    const db = getDb();
    return db.select().from(categories);
  }),

  coupons: adminQuery.query(async () => {
    const db = getDb();
    return db.select().from(coupons);
  }),

  createCoupon: adminQuery
    .input(
      z.object({
        code: z.string().min(3).max(50),
        description: z.string().min(3).max(255),
        discountType: z.enum(["percent", "fixed", "free_delivery"]),
        value: z.number().min(0).max(1000),
        minOrder: z.number().min(0).max(1000),
        maxDiscount: z.number().min(0).max(1000).optional(),
      }),
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.insert(coupons).values({
        code: input.code.toUpperCase().trim(),
        description: input.description,
        discountType: input.discountType,
        value: input.value,
        minOrder: input.minOrder,
        maxDiscount: input.maxDiscount ?? null,
        isActive: true,
      });
      return { success: true };
    }),

  toggleCoupon: adminQuery
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const coupon = await db.query.coupons.findFirst({ where: eq(coupons.id, input.id) });
      if (!coupon) throw new TRPCError({ code: "NOT_FOUND", message: "Coupon not found." });
      await db.update(coupons).set({ isActive: !coupon.isActive }).where(eq(coupons.id, input.id));
      return { success: true };
    }),
});
