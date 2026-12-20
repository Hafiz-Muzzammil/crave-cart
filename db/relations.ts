import { relations } from "drizzle-orm";
import {
  users,
  categories,
  foods,
  reviews,
  favorites,
  orders,
  orderItems,
} from "./schema";

export const categoriesRelations = relations(categories, ({ many }) => ({
  foods: many(foods),
}));

export const foodsRelations = relations(foods, ({ one, many }) => ({
  category: one(categories, {
    fields: [foods.categoryId],
    references: [categories.id],
  }),
  reviews: many(reviews),
  favorites: many(favorites),
}));

export const usersRelations = relations(users, ({ many }) => ({
  reviews: many(reviews),
  favorites: many(favorites),
  orders: many(orders),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  food: one(foods, {
    fields: [reviews.foodId],
    references: [foods.id],
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  food: one(foods, {
    fields: [favorites.foodId],
    references: [foods.id],
  }),
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
}));
