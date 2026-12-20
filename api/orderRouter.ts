import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { coupons, foods, orderItems, orders, ORDER_STATUSES } from "@db/schema";
import {
  ADVANCE_AFTER_MS,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  money,
  ORDER_FLOW,
  TAX_RATE,
} from "@contracts/shop";
import { and, desc, eq, gte, inArray } from "drizzle-orm";

type OrderRow = typeof orders.$inferSelect;

/** Advance an order's status based on elapsed time (demo simulation). */
async function advanceOrder<T extends OrderRow>(order: T): Promise<T> {
  if (order.status === "delivered" || order.status === "cancelled") return order;
  let status = order.status as string;
  let changed = false;
  let elapsed = Date.now() - new Date(order.statusUpdatedAt).getTime();

  // Walk the flow while enough time has elapsed
  let guard = 0;
  while (guard++ < 4) {
    const idx = ORDER_FLOW.indexOf(status as (typeof ORDER_FLOW)[number]);
    if (idx < 0 || idx >= ORDER_FLOW.length - 1) break;
    const wait = ADVANCE_AFTER_MS[status] ?? Infinity;
    if (elapsed < wait) break;
    status = ORDER_FLOW[idx + 1];
    elapsed -= wait;
    changed = true;
  }

  if (changed && status !== order.status) {
    const db = getDb();
    await db
      .update(orders)
      .set({ status: status as OrderRow["status"], statusUpdatedAt: new Date() })
      .where(eq(orders.id, order.id));
    return { ...order, status: status as OrderRow["status"], statusUpdatedAt: new Date() };
  }
  return order;
}

async function computeTotals(
  items: { foodId: number; quantity: number }[],
  couponCode?: string,
) {
  const db = getDb();
  const ids = items.map((i) => i.foodId);
  const dbFoods = await db.select().from(foods).where(inArray(foods.id, ids));
  const foodMap = new Map(dbFoods.map((f) => [f.id, f]));

  for (const item of items) {
    const f = foodMap.get(item.foodId);
    if (!f) throw new TRPCError({ code: "BAD_REQUEST", message: "A menu item no longer exists." });
    if (!f.isAvailable)
      throw new TRPCError({ code: "BAD_REQUEST", message: `"${f.name}" is currently unavailable.` });
  }

  const subtotal = money(
    items.reduce((sum, i) => sum + foodMap.get(i.foodId)!.price * i.quantity, 0),
  );
  let deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const tax = money(subtotal * TAX_RATE);
  let discount = 0;
  let appliedCoupon: string | null = null;

  if (couponCode) {
    const coupon = await db.query.coupons.findFirst({
      where: eq(coupons.code, couponCode.toUpperCase().trim()),
    });
    if (!coupon || !coupon.isActive) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or expired coupon code." });
    }
    if (subtotal < coupon.minOrder) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: `This coupon needs a minimum order of $${coupon.minOrder}.`,
      });
    }
    if (coupon.discountType === "percent") {
      discount = money((subtotal * coupon.value) / 100);
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    } else if (coupon.discountType === "fixed") {
      discount = Math.min(coupon.value, subtotal);
    } else if (coupon.discountType === "free_delivery") {
      deliveryFee = 0;
    }
    appliedCoupon = coupon.code;
  }

  const total = money(Math.max(0, subtotal + deliveryFee + tax - discount));
  return { subtotal, deliveryFee: money(deliveryFee), tax, discount: money(discount), total, appliedCoupon, foodMap };
}

export const orderRouter = createRouter({
  create: authedQuery
    .input(
      z.object({
        items: z
          .array(
            z.object({
              foodId: z.number().int(),
              quantity: z.number().int().min(1).max(20),
            }),
          )
          .min(1),
        customerName: z.string().min(2).max(200),
        phone: z.string().min(7).max(30),
        address: z.string().min(10).max(1000),
        instructions: z.string().max(500).optional(),
        paymentMethod: z.enum(["card", "upi", "netbanking", "wallet", "cod"]),
        couponCode: z.string().max(50).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();

      // Duplicate-order guard: identical order in the last 30s → return it
      const recent = await db
        .select()
        .from(orders)
        .where(
          and(
            eq(orders.userId, ctx.user.id),
            gte(orders.createdAt, new Date(Date.now() - 30_000)),
          ),
        )
        .orderBy(desc(orders.createdAt))
        .limit(1);
      const totals = await computeTotals(input.items, input.couponCode);
      if (recent[0] && Math.abs(recent[0].total - totals.total) < 0.01) {
        return { orderId: recent[0].id, duplicate: true };
      }

      const { foodMap, ...t } = totals;
      const [ inserted ] = await db
        .insert(orders)
        .values({
          userId: ctx.user.id,
          status: "placed",
          subtotal: t.subtotal,
          deliveryFee: t.deliveryFee,
          tax: t.tax,
          discount: t.discount,
          total: t.total,
          couponCode: t.appliedCoupon,
          customerName: input.customerName,
          phone: input.phone,
          address: input.address,
          instructions: input.instructions ?? null,
          paymentMethod: input.paymentMethod,
          paymentStatus: input.paymentMethod === "cod" ? "pending" : "paid",
        })
        .$returningId();

      await db.insert(orderItems).values(
        input.items.map((i) => {
          const f = foodMap.get(i.foodId)!;
          return {
            orderId: inserted.id,
            foodId: f.id,
            name: f.name,
            price: f.price,
            quantity: i.quantity,
            image: f.image,
          };
        }),
      );

      return { orderId: inserted.id, duplicate: false };
    }),

  myOrders: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const rows = await db.query.orders.findMany({
      where: eq(orders.userId, ctx.user.id),
      orderBy: desc(orders.createdAt),
      with: { items: true },
    });
    return Promise.all(rows.map((o) => advanceOrder(o)));
  }),

  byId: authedQuery
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const order = await db.query.orders.findFirst({
        where: eq(orders.id, input.id),
        with: { items: true },
      });
      if (!order) return null;
      if (order.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your order." });
      }
      return advanceOrder(order);
    }),

  cancel: authedQuery
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const order = await db.query.orders.findFirst({ where: eq(orders.id, input.id) });
      if (!order || order.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Order not found." });
      }
      if (order.status !== "placed" && order.status !== "preparing") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "This order can no longer be cancelled.",
        });
      }
      await db
        .update(orders)
        .set({ status: "cancelled", statusUpdatedAt: new Date() })
        .where(eq(orders.id, input.id));
      return { success: true };
    }),
});

export { ORDER_STATUSES };
