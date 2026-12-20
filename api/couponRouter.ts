import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { coupons } from "@db/schema";
import { money } from "@contracts/shop";
import { eq } from "drizzle-orm";

export const couponRouter = createRouter({
  validate: authedQuery
    .input(z.object({ code: z.string().min(1).max(50), subtotal: z.number().min(0) }))
    .query(async ({ input }) => {
      const db = getDb();
      const coupon = await db.query.coupons.findFirst({
        where: eq(coupons.code, input.code.toUpperCase().trim()),
      });
      if (!coupon || !coupon.isActive) {
        return { valid: false as const, message: "Invalid or expired coupon code." };
      }
      if (input.subtotal < coupon.minOrder) {
        return {
          valid: false as const,
          message: `Add $${money(coupon.minOrder - input.subtotal).toFixed(2)} more to use ${coupon.code}.`,
        };
      }
      let discount = 0;
      let freeDelivery = false;
      if (coupon.discountType === "percent") {
        discount = money((input.subtotal * coupon.value) / 100);
        if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
      } else if (coupon.discountType === "fixed") {
        discount = Math.min(coupon.value, input.subtotal);
      } else {
        freeDelivery = true;
      }
      return {
        valid: true as const,
        code: coupon.code,
        description: coupon.description,
        discount: money(discount),
        freeDelivery,
        message: freeDelivery
          ? "Free delivery applied!"
          : `You saved $${money(discount).toFixed(2)}!`,
      };
    }),
});
