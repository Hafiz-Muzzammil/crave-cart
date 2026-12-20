import { authRouter } from "./auth-router";
import { createRouter, publicQuery } from "./middleware";
import { menuRouter } from "./menuRouter";
import { orderRouter } from "./orderRouter";
import { reviewRouter } from "./reviewRouter";
import { favoriteRouter } from "./favoriteRouter";
import { couponRouter } from "./couponRouter";
import { adminRouter } from "./adminRouter";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  menu: menuRouter,
  order: orderRouter,
  review: reviewRouter,
  favorite: favoriteRouter,
  coupon: couponRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
