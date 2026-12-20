import { getDb } from "../api/queries/connection";
import {
  categories,
  foods,
  coupons,
  users,
  reviews,
} from "./schema";
import { eq } from "drizzle-orm";

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

async function seed() {
  const db = getDb();
  console.log("Seeding database...");

  // --- Categories -----------------------------------------------------------
  const existingCats = await db.select().from(categories);
  if (existingCats.length > 0) {
    console.log("Database already seeded, skipping.");
    process.exit(0);
  }

  await db.insert(categories).values([
    { name: "Burgers", slug: "burgers", icon: "🍔", sortOrder: 1 },
    { name: "Pizza", slug: "pizza", icon: "🍕", sortOrder: 2 },
    { name: "Asian", slug: "asian", icon: "🍜", sortOrder: 3 },
    { name: "Sushi", slug: "sushi", icon: "🍣", sortOrder: 4 },
    { name: "Healthy", slug: "healthy", icon: "🥗", sortOrder: 5 },
    { name: "Mexican", slug: "mexican", icon: "🌮", sortOrder: 6 },
    { name: "Desserts", slug: "desserts", icon: "🍰", sortOrder: 7 },
    { name: "Drinks", slug: "drinks", icon: "🥤", sortOrder: 8 },
  ]);

  const cats = await db.select().from(categories);
  const catId = (slug: string) => cats.find((c) => c.slug === slug)!.id;

  // --- Foods ----------------------------------------------------------------
  await db.insert(foods).values([
    // Burgers
    { categoryId: catId("burgers"), name: "Classic Smash Burger", description: "Double smashed beef patties, melted American cheese, pickles, onions and our secret crave sauce on a toasted potato bun.", price: 9.99, image: img("1568901346375-23c9450c58cd"), isVeg: false, isFeatured: true, prepTime: 15, calories: 720, spicyLevel: 0 },
    { categoryId: catId("burgers"), name: "Bacon BBQ Stack", description: "Flame-grilled beef, crispy bacon, smoked cheddar, onion rings and hickory BBQ sauce. A towering masterpiece.", price: 12.49, image: img("1571091718767-18b5b1457add"), isVeg: false, isFeatured: true, prepTime: 18, calories: 890, spicyLevel: 1 },
    { categoryId: catId("burgers"), name: "Crispy Chicken Burger", description: "Buttermilk-fried chicken thigh, spicy mayo, shredded lettuce and dill pickles in a brioche bun.", price: 10.49, image: img("1550547660-d9450f859349"), isVeg: false, isFeatured: false, prepTime: 16, calories: 680, spicyLevel: 1 },
    { categoryId: catId("burgers"), name: "Veggie Deluxe Burger", description: "Grilled halloumi and portobello stack with avocado, sun-dried tomato pesto and rocket on a whole-grain bun.", price: 10.99, image: img("1551782450-a2132b4ba21d"), isVeg: true, isFeatured: false, prepTime: 14, calories: 540, spicyLevel: 0 },
    // Pizza
    { categoryId: catId("pizza"), name: "Margherita Artigianale", description: "San Marzano tomatoes, fior di latte mozzarella, fresh basil and cold-pressed olive oil on wood-fired sourdough.", price: 11.99, image: img("1513104890138-7c749659a591"), isVeg: true, isFeatured: true, prepTime: 20, calories: 850, spicyLevel: 0 },
    { categoryId: catId("pizza"), name: "Pepperoni Blaze", description: "Loaded double pepperoni, mozzarella blend, oregano and a drizzle of hot honey on a crispy stone-baked base.", price: 13.99, image: img("1565299624946-b28f40a0ae38"), isVeg: false, isFeatured: true, prepTime: 22, calories: 1050, spicyLevel: 2 },
    { categoryId: catId("pizza"), name: "Quattro Formaggi", description: "Mozzarella, gorgonzola, fontina and parmesan with a touch of cream and cracked black pepper.", price: 14.49, image: img("1628840042765-356cda07504e"), isVeg: true, isFeatured: false, prepTime: 22, calories: 980, spicyLevel: 0 },
    { categoryId: catId("pizza"), name: "BBQ Chicken Pizza", description: "Char-grilled chicken, red onions, smoked mozzarella, coriander and tangy BBQ swirl.", price: 14.99, image: img("1593560708920-61dd98c46a4e"), isVeg: false, isFeatured: false, prepTime: 24, calories: 990, spicyLevel: 1 },
    // Asian
    { categoryId: catId("asian"), name: "Tonkotsu Ramen", description: "18-hour pork broth, chashu belly, soft ajitama egg, nori, spring onions and black garlic oil.", price: 13.49, image: img("1569718212165-3a8278d5f624"), isVeg: false, isFeatured: true, prepTime: 25, calories: 640, spicyLevel: 1 },
    { categoryId: catId("asian"), name: "Pad Thai", description: "Wok-tossed rice noodles, tiger prawns, tofu, bean sprouts, crushed peanuts and tamarind glaze.", price: 12.99, image: img("1585032226651-759b368d7246"), isVeg: false, isFeatured: false, prepTime: 20, calories: 590, spicyLevel: 1 },
    { categoryId: catId("asian"), name: "Butter Chicken", description: "Tandoori chicken simmered in creamy tomato-fenugreek makhani. Served with basmati rice and naan.", price: 13.99, image: img("1585937421612-70a008356fbe"), isVeg: false, isFeatured: true, prepTime: 25, calories: 760, spicyLevel: 2 },
    { categoryId: catId("asian"), name: "Chicken Biryani", description: "Fragrant aged basmati layered with saffron, fried onions and slow-cooked chicken. Served with raita.", price: 12.49, image: img("1563379091339-03b21ab4a4f8"), isVeg: false, isFeatured: false, prepTime: 30, calories: 820, spicyLevel: 2 },
    { categoryId: catId("asian"), name: "Pan-Fried Dumplings", description: "Hand-pleated pork and chive gyoza with crispy lace bottoms, black vinegar and chilli oil dip.", price: 8.99, image: img("1496116218417-1a781b1c416c"), isVeg: false, isFeatured: false, prepTime: 15, calories: 420, spicyLevel: 1 },
    { categoryId: catId("asian"), name: "Veggie Chow Mein", description: "Crispy noodles tossed with shiitake, peppers, mangetout and ginger-sesame soy. Fully plant-based.", price: 10.49, image: img("1552611052-33e04de081de"), isVeg: true, isFeatured: false, prepTime: 18, calories: 480, spicyLevel: 0 },
    // Sushi
    { categoryId: catId("sushi"), name: "Salmon Lover Platter", description: "12 pieces of salmon nigiri, maki and sashimi-cut belly. Sourced daily, cut to order.", price: 16.99, image: img("1579871494447-9811cf80d66c"), isVeg: false, isFeatured: true, prepTime: 20, calories: 480, spicyLevel: 0 },
    { categoryId: catId("sushi"), name: "Dragon Roll", description: "Tempura prawn, avocado, cucumber, tobiko and unagi glaze. Eight generous pieces.", price: 14.49, image: img("1579954115545-a95591f28bfc"), isVeg: false, isFeatured: false, prepTime: 18, calories: 520, spicyLevel: 1 },
    // Healthy
    { categoryId: catId("healthy"), name: "Rainbow Buddha Bowl", description: "Quinoa, roasted chickpeas, edamame, pickled cabbage, avocado and tahini-miso dressing.", price: 11.49, image: img("1512621776951-a57141f2eefd"), isVeg: true, isFeatured: true, prepTime: 12, calories: 460, spicyLevel: 0 },
    { categoryId: catId("healthy"), name: "Grilled Chicken Caesar", description: "Charred chicken, baby gem, sourdough croutons, shaved parmesan and light caesar dressing.", price: 10.99, image: img("1546069901-ba9599a7e63c"), isVeg: false, isFeatured: false, prepTime: 14, calories: 520, spicyLevel: 0 },
    { categoryId: catId("healthy"), name: "Harvest Grain Salad", description: "Farro, roasted squash, kale, cranberries, candied pecans and maple-dijon vinaigrette.", price: 10.49, image: img("1540189549336-e6e99c3679fe"), isVeg: true, isFeatured: false, prepTime: 12, calories: 430, spicyLevel: 0 },
    { categoryId: catId("healthy"), name: "Protein Power Plate", description: "Grilled salmon, sweet potato, asparagus and lemon-herb butter. High protein, low carb.", price: 14.49, image: img("1467003909585-2f8a72700288"), isVeg: false, isFeatured: false, prepTime: 18, calories: 560, spicyLevel: 0 },
    // Mexican
    { categoryId: catId("mexican"), name: "Baja Fish Tacos", description: "Crispy battered cod, chipotle crema, pickled slaw and lime in warm corn tortillas. Trio of three.", price: 11.99, image: img("1565299585323-38d6b0865b47"), isVeg: false, isFeatured: true, prepTime: 16, calories: 640, spicyLevel: 2 },
    { categoryId: catId("mexican"), name: "Carne Asada Tacos", description: "Flame-grilled steak, charred salsa, guacamole and fresh coriander on double corn tortillas.", price: 12.99, image: img("1551504734-5ee1c4a1479b"), isVeg: false, isFeatured: false, prepTime: 18, calories: 680, spicyLevel: 2 },
    { categoryId: catId("mexican"), name: "Loaded Chicken Burrito", description: "Adobo chicken, cilantro-lime rice, black beans, pico de gallo, cheese and sour cream. Foil-wrapped giant.", price: 11.49, image: img("1589302168068-964664d93dc0"), isVeg: false, isFeatured: false, prepTime: 15, calories: 890, spicyLevel: 1 },
    // Mains / Grill
    { categoryId: catId("burgers"), name: "Southern Fried Chicken", description: "Buttermilk-brined, double-dredged and pressure-fried. Served with honey butter and pickles.", price: 12.99, image: img("1626082927389-6cd097cdc6ec"), isVeg: false, isFeatured: false, prepTime: 22, calories: 940, spicyLevel: 1 },
    { categoryId: catId("burgers"), name: "Ribeye Steak Frites", description: "28-day aged ribeye, truffle fries, garlic herb butter and rocket salad.", price: 19.99, image: img("1546833999-b9f581a1996d"), isVeg: false, isFeatured: true, prepTime: 28, calories: 1050, spicyLevel: 0 },
    { categoryId: catId("asian"), name: "Fettuccine Alfredo", description: "Silky parmesan cream sauce, grilled chicken, cracked pepper and fresh parsley over ribbon pasta.", price: 12.49, image: img("1621996346565-e3dbc646d9a9"), isVeg: false, isFeatured: false, prepTime: 18, calories: 780, spicyLevel: 0 },
    { categoryId: catId("asian"), name: "Spicy Penne Arrabbiata", description: "Slow-simmered tomato sugo, calabrian chillies, garlic and torn basil. Vegan friendly.", price: 10.99, image: img("1563379926898-05f4575a45d8"), isVeg: true, isFeatured: false, prepTime: 16, calories: 620, spicyLevel: 3 },
    { categoryId: catId("mexican"), name: "Crispy Fish Sandwich", description: "Panko-crusted cod fillet, tartar sauce, shredded lettuce and American cheese on a brioche bun.", price: 10.99, image: img("1528735602780-2552fd46c7af"), isVeg: false, isFeatured: false, prepTime: 14, calories: 590, spicyLevel: 0 },
    // Desserts
    { categoryId: catId("desserts"), name: "Molten Chocolate Cake", description: "Warm dark chocolate fondant with a flowing centre, vanilla bean gelato and cocoa soil.", price: 7.99, image: img("1578985545062-69928b1d9587"), isVeg: true, isFeatured: true, prepTime: 14, calories: 480, spicyLevel: 0 },
    { categoryId: catId("desserts"), name: "Berry Cheesecake", description: "Baked New York cheesecake, macerated berries and buttery biscuit base.", price: 6.99, image: img("1565958011703-44f9829ba187"), isVeg: true, isFeatured: false, prepTime: 8, calories: 420, spicyLevel: 0 },
    { categoryId: catId("desserts"), name: "Salted Caramel Sundae", description: "Triple-scoop vanilla, salted caramel, candied pecans, whipped cream and a wafer.", price: 6.49, image: img("1563805042-7684c019e1cb"), isVeg: true, isFeatured: false, prepTime: 6, calories: 520, spicyLevel: 0 },
    { categoryId: catId("desserts"), name: "Fluffy Pancake Stack", description: "Five buttermilk pancakes, maple syrup, whipped butter and fresh blueberries.", price: 8.49, image: img("1567620905732-2d1ec7ab7445"), isVeg: true, isFeatured: false, prepTime: 12, calories: 640, spicyLevel: 0 },
    { categoryId: catId("desserts"), name: "Tiramisu Classico", description: "Espresso-soaked savoiardi, mascarpone cream and a heavy dusting of Valrhona cocoa.", price: 7.49, image: img("1571115177098-24ec42ed204d"), isVeg: true, isFeatured: false, prepTime: 8, calories: 450, spicyLevel: 0 },
    // Drinks
    { categoryId: catId("drinks"), name: "Cold Brew Coffee", description: "18-hour slow-steeped single origin, served over ice with optional oat milk.", price: 4.49, image: img("1509042239860-f550ce710b93"), isVeg: true, isFeatured: false, prepTime: 4, calories: 15, spicyLevel: 0 },
    { categoryId: catId("drinks"), name: "Caramel Frappe", description: "Double espresso, caramel drizzle, whipped cream and crunchy caramel bits.", price: 5.49, image: img("1541167760496-1628856ab772"), isVeg: true, isFeatured: false, prepTime: 5, calories: 380, spicyLevel: 0 },
    { categoryId: catId("drinks"), name: "Berry Bliss Smoothie", description: "Strawberries, blueberries, banana, Greek yogurt and honey. Thick and ice-cold.", price: 5.99, image: img("1553530666-ba11a7da3888"), isVeg: true, isFeatured: false, prepTime: 5, calories: 260, spicyLevel: 0 },
    { categoryId: catId("drinks"), name: "Virgin Mojito Cooler", description: "Muddled mint, lime, soda and a touch of cane sugar. Zero alcohol, all refreshment.", price: 4.99, image: img("1551538827-9c037cb4f32a"), isVeg: true, isFeatured: false, prepTime: 4, calories: 120, spicyLevel: 0 },
  ]);

  // --- Coupons ----------------------------------------------------------------
  await db.insert(coupons).values([
    { code: "WELCOME20", description: "20% off your first order", discountType: "percent", value: 20, minOrder: 15, maxDiscount: 12, isActive: true },
    { code: "CRAVE10", description: "10% off orders over $25", discountType: "percent", value: 10, minOrder: 25, maxDiscount: 8, isActive: true },
    { code: "FREEDEL", description: "Free delivery on orders over $20", discountType: "free_delivery", value: 0, minOrder: 20, maxDiscount: null, isActive: true },
    { code: "FLAT5", description: "$5 off orders over $30", discountType: "fixed", value: 5, minOrder: 30, maxDiscount: null, isActive: true },
  ]);

  // --- Demo users + reviews ---------------------------------------------------
  await db.insert(users).values([
    { unionId: "seed-user-aisha", name: "Aisha Kapoor", email: "aisha@example.com", avatar: null, role: "user" },
    { unionId: "seed-user-marcus", name: "Marcus Chen", email: "marcus@example.com", avatar: null, role: "user" },
    { unionId: "seed-user-sofia", name: "Sofia Reyes", email: "sofia@example.com", avatar: null, role: "user" },
    { unionId: "seed-user-james", name: "James O'Brien", email: "james@example.com", avatar: null, role: "user" },
    { unionId: "seed-user-priya", name: "Priya Nair", email: "priya@example.com", avatar: null, role: "user" },
    { unionId: "seed-user-leo", name: "Leo Fischer", email: "leo@example.com", avatar: null, role: "user" },
  ]);

  const demoUsers = await db.select().from(users);
  const allFoods = await db.select().from(foods);

  const praise: Record<number, string[]> = {
    5: [
      "Absolutely incredible — best I've had in ages. Will order again!",
      "Restaurant quality at home. Arrived hot and fresh.",
      "10/10. The flavors are unreal, portion was generous too.",
      "My new obsession. Perfectly cooked and beautifully packed.",
      "Exceeded every expectation. Worth every penny.",
    ],
    4: [
      "Really good, would definitely order again. Slightly small portion.",
      "Tasty and fresh. Delivery took a bit longer than expected.",
      "Great flavor, could use a touch more seasoning for my taste.",
      "Solid choice! Packaging kept everything warm and crisp.",
    ],
    3: [
      "Decent overall. Good but not memorable.",
      "Fine for a quick meal — nothing special though.",
    ],
  };

  const reviewRows: {
    foodId: number;
    userId: number;
    rating: number;
    comment: string;
  }[] = [];

  allFoods.forEach((food, i) => {
    const count = 2 + (i % 3); // 2-4 reviews per food
    for (let k = 0; k < count; k++) {
      const user = demoUsers[(i + k) % demoUsers.length];
      const rating = i % 5 === 4 ? (k % 2 === 0 ? 4 : 5) : k % 3 === 2 ? 4 : 5;
      const pool = praise[rating];
      reviewRows.push({
        foodId: food.id,
        userId: user.id,
        rating,
        comment: pool[(i + k) % pool.length],
      });
    }
  });

  // Insert in chunks to stay under packet limits
  const chunk = 25;
  for (let i = 0; i < reviewRows.length; i += chunk) {
    await db.insert(reviews).values(reviewRows.slice(i, i + chunk));
  }

  const catCount = await db.select().from(categories);
  const foodCount = await db.select().from(foods);
  console.log(
    `Seeded ${catCount.length} categories, ${foodCount.length} foods, ${reviewRows.length} reviews.`,
  );
  console.log("Done.");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
