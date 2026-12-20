import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  boolean,
  decimal,
  uniqueIndex,
  index,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ---------------------------------------------------------------------------
// Menu
// ---------------------------------------------------------------------------

export const categories = mysqlTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  icon: varchar("icon", { length: 20 }).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
});

export type Category = typeof categories.$inferSelect;

export const foods = mysqlTable(
  "foods",
  {
    id: serial("id").primaryKey(),
    categoryId: bigint("categoryId", { mode: "number", unsigned: true })
      .notNull()
      .references(() => categories.id),
    name: varchar("name", { length: 200 }).notNull(),
    description: text("description").notNull(),
    price: decimal("price", { precision: 10, scale: 2, mode: "number" }).notNull(),
    image: text("image").notNull(),
    isVeg: boolean("isVeg").default(false).notNull(),
    isFeatured: boolean("isFeatured").default(false).notNull(),
    isAvailable: boolean("isAvailable").default(true).notNull(),
    prepTime: int("prepTime").default(20).notNull(),
    calories: int("calories").default(0).notNull(),
    spicyLevel: int("spicyLevel").default(0).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    categoryIdx: index("food_category_idx").on(table.categoryId),
    nameIdx: index("food_name_idx").on(table.name),
  }),
);

export type Food = typeof foods.$inferSelect;
export type InsertFood = typeof foods.$inferInsert;

// ---------------------------------------------------------------------------
// Reviews & Favorites
// ---------------------------------------------------------------------------

export const reviews = mysqlTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    foodId: bigint("foodId", { mode: "number", unsigned: true })
      .notNull()
      .references(() => foods.id),
    userId: bigint("userId", { mode: "number", unsigned: true })
      .notNull()
      .references(() => users.id),
    rating: int("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    foodUserUnique: uniqueIndex("review_food_user_unique").on(table.foodId, table.userId),
    foodIdx: index("review_food_idx").on(table.foodId),
  }),
);

export type Review = typeof reviews.$inferSelect;

export const favorites = mysqlTable(
  "favorites",
  {
    id: serial("id").primaryKey(),
    userId: bigint("userId", { mode: "number", unsigned: true })
      .notNull()
      .references(() => users.id),
    foodId: bigint("foodId", { mode: "number", unsigned: true })
      .notNull()
      .references(() => foods.id),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userFoodUnique: uniqueIndex("fav_user_food_unique").on(table.userId, table.foodId),
  }),
);

export type Favorite = typeof favorites.$inferSelect;

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export const ORDER_STATUSES = [
  "placed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const orders = mysqlTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    userId: bigint("userId", { mode: "number", unsigned: true })
      .notNull()
      .references(() => users.id),
    status: mysqlEnum("status", ORDER_STATUSES).default("placed").notNull(),
    subtotal: decimal("subtotal", { precision: 10, scale: 2, mode: "number" }).notNull(),
    deliveryFee: decimal("deliveryFee", { precision: 10, scale: 2, mode: "number" }).notNull(),
    tax: decimal("tax", { precision: 10, scale: 2, mode: "number" }).notNull(),
    discount: decimal("discount", { precision: 10, scale: 2, mode: "number" }).default(0).notNull(),
    total: decimal("total", { precision: 10, scale: 2, mode: "number" }).notNull(),
    couponCode: varchar("couponCode", { length: 50 }),
    customerName: varchar("customerName", { length: 200 }).notNull(),
    phone: varchar("phone", { length: 30 }).notNull(),
    address: text("address").notNull(),
    instructions: text("instructions"),
    paymentMethod: mysqlEnum("paymentMethod", ["card", "upi", "netbanking", "wallet", "cod"]).notNull(),
    paymentStatus: mysqlEnum("paymentStatus", ["paid", "pending"]).default("paid").notNull(),
    statusUpdatedAt: timestamp("statusUpdatedAt").defaultNow().notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userIdx: index("order_user_idx").on(table.userId),
    statusIdx: index("order_status_idx").on(table.status),
  }),
);

export type Order = typeof orders.$inferSelect;

export const orderItems = mysqlTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: bigint("orderId", { mode: "number", unsigned: true })
      .notNull()
      .references(() => orders.id),
    foodId: bigint("foodId", { mode: "number", unsigned: true }).notNull(),
    name: varchar("name", { length: 200 }).notNull(),
    price: decimal("price", { precision: 10, scale: 2, mode: "number" }).notNull(),
    quantity: int("quantity").notNull(),
    image: text("image"),
  },
  (table) => ({
    orderIdx: index("orderitem_order_idx").on(table.orderId),
  }),
);

export type OrderItem = typeof orderItems.$inferSelect;

// ---------------------------------------------------------------------------
// Coupons
// ---------------------------------------------------------------------------

export const coupons = mysqlTable("coupons", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  description: varchar("description", { length: 255 }).notNull(),
  discountType: mysqlEnum("discountType", ["percent", "fixed", "free_delivery"]).notNull(),
  value: decimal("value", { precision: 10, scale: 2, mode: "number" }).notNull(),
  minOrder: decimal("minOrder", { precision: 10, scale: 2, mode: "number" }).default(0).notNull(),
  maxDiscount: decimal("maxDiscount", { precision: 10, scale: 2, mode: "number" }),
  isActive: boolean("isActive").default(true).notNull(),
});

export type Coupon = typeof coupons.$inferSelect;
