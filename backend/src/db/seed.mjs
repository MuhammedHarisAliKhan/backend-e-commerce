/**
 * Idempotent seed for ZUNAIS SHOP.
 * Run with:  node src/db/seed.mjs
 */
import "dotenv/config";
import { randomBytes, scryptSync } from "node:crypto";
import pg from "pg";

const { Pool } = pg;
const DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db";

const pool = new Pool({ connectionString: DATABASE_URL });

const hashPassword = (password) => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
};

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const px = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940`;

const CATEGORIES = [
  {
    marketplace: "products",
    name: "Products",
    subtitle: "Buy and Sell Everything",
    description:
      "All physical products except food and beverages — electronics, fashion, furniture, appliances, vehicles, books, toys and hardware.",
  },
  {
    marketplace: "food",
    name: "Food",
    subtitle: "Order Food and Drinks",
    description:
      "Exclusively edible food and drink items — restaurants, bakeries, grocery shops, home kitchens and beverage counters.",
  },
  {
    marketplace: "services",
    name: "Services",
    subtitle: "Find and Hire Professionals",
    description:
      "Exclusively services offered by real people, professionals or service businesses, with portfolios, pricing and reviews.",
  },
];

const SUBCATEGORIES = {
  products: [
    "Mobile Phones",
    "Laptops & Computers",
    "Electronics",
    "Clothes & Fashion",
    "Shoes",
    "Furniture",
    "Home Appliances",
    "Beauty Products",
    "Books & Stationery",
    "Sports Equipment",
    "Vehicles & Accessories",
    "Toys",
    "Hardware & Tools",
  ],
  food: [
    "Biryani & Rice",
    "Pizza",
    "Burgers & Fast Food",
    "Desi Food",
    "Bakery & Cakes",
    "Sweets & Desserts",
    "Fruits & Vegetables",
    "Meat & Seafood",
    "Dairy Products",
    "Snacks",
    "Tea & Coffee",
    "Fresh Juices",
    "Cold Drinks",
  ],
  services: [
    "Graphic Design",
    "Web Development",
    "Mobile App Development",
    "Electrician",
    "Plumber",
    "Carpenter",
    "Painter",
    "AC Repair",
    "Home Cleaning",
    "Teaching & Tutoring",
    "Photography",
    "Video Editing",
    "Digital Marketing",
    "Content Writing",
    "Tailoring",
    "Beauty Services",
    "Transportation",
    "Home Maintenance",
  ],
};

const PEOPLE = [
  {
    key: "admin",
    name: "Zunais Admin",
    email: "admin@zunais.shop",
    role: "admin",
    city: "Head Office",
    businessName: "ZUNAIS SHOP",
  },
  {
    key: "aisha",
    name: "Aisha Karim",
    email: "aisha@zunaismail.com",
    role: "seller",
    city: "Karachi",
    businessName: "Karim Electronics",
  },
  {
    key: "bilal",
    name: "Bilal Ahmed",
    email: "bilal@zunaismail.com",
    role: "seller",
    city: "Lahore",
    businessName: "Bilal Mobile Hub",
  },
  {
    key: "sana",
    name: "Sana Qureshi",
    email: "sana@zunaismail.com",
    role: "seller",
    city: "Karachi",
    businessName: "Spice Route Kitchen",
  },
  {
    key: "marco",
    name: "Marco Silva",
    email: "marco@zunaismail.com",
    role: "seller",
    city: "Islamabad",
    businessName: "Bella Napoli Pizzeria",
  },
  {
    key: "hamza",
    name: "Hamza Raza",
    email: "hamza@zunaismail.com",
    role: "seller",
    city: "Remote · Dubai",
    businessName: "Hamza Raza Studio",
  },
  {
    key: "farhan",
    name: "Farhan Iqbal",
    email: "farhan@zunaismail.com",
    role: "seller",
    city: "Rawalpindi",
    businessName: "FixIt Home Services",
  },
  {
    key: "zara",
    name: "Zara Malik",
    email: "zara@zunaismail.com",
    role: "customer",
    city: "Multan",
    businessName: null,
  },
];

const PRODUCTS = [
  {
    owner: "aisha",
    sub: "Laptops & Computers",
    name: "MacBook Air 13” M2 — 256GB Space Grey",
    description:
      "Barely used MacBook Air with the M2 chip, 8GB unified memory and 256GB SSD. Battery cycle count under 60, original charger and box included. Small scuff on the bottom case, screen is flawless.",
    images: [px(14438772), px(14541063)],
    price: 899,
    brand: "Apple",
    condition: "like_new",
    stock: 2,
    location: "Karachi, PK",
    delivery: ["pickup", "nationwide"],
    featured: true,
    views: 412,
  },
  {
    owner: "bilal",
    sub: "Mobile Phones",
    name: "Samsung Galaxy S24 Ultra 512GB (PTA Approved)",
    description:
      "Flagship Galaxy S24 Ultra in titanium black. PTA approved with full box, 45W charger and unused earbuds. Screen protector applied since day one, no dents on the frame.",
    images: [px(10603698)],
    price: 1149,
    brand: "Samsung",
    condition: "new",
    stock: 5,
    location: "Lahore, PK",
    delivery: ["pickup", "local", "nationwide"],
    featured: true,
    views: 688,
  },
  {
    owner: "aisha",
    sub: "Electronics",
    name: "Sony WH-1000XM5 Noise Cancelling Headphones",
    description:
      "Industry leading noise cancellation headphones with 30-hour battery life. Includes travel case, USB-C cable and 3.5mm audio cable. Perfect for flights and long study sessions.",
    images: [px(9956771)],
    price: 268,
    brand: "Sony",
    condition: "refurbished",
    stock: 8,
    location: "Karachi, PK",
    delivery: ["nationwide", "meetup"],
    featured: false,
    views: 231,
  },
];

const FOOD = [
  {
    owner: "sana",
    sub: "Biryani & Rice",
    name: "Sindhi Chicken Biryani (Family Platter)",
    description:
      "Slow-layered basmati rice with tender chicken, potatoes and our secret masala. Served with raita, shami kabab and salad. Feeds three to four people generously.",
    images: [px(36009120), px(35123985)],
    price: 18.5,
    ingredients: "Basmati rice, chicken, yoghurt, tomato, whole spices, mint, fried onion",
    prep: 35,
    availability: "available",
    shopName: "Spice Route Kitchen",
    location: "Clifton, Karachi",
    delivery: ["delivery", "pickup", "catering"],
    veg: false,
    featured: true,
    views: 512,
  },
  {
    owner: "marco",
    sub: "Pizza",
    name: "Wood-Fired Margherita 12”",
    description:
      "Neapolitan dough fermented for 48 hours, San Marzano tomato, fior di latte mozzarella and fresh basil. Baked at 430°C for 90 seconds in our imported wood oven.",
    images: [px(36067437)],
    price: 14,
    ingredients: "Flour, water, salt, yeast, tomato, mozzarella, basil, olive oil",
    prep: 18,
    availability: "available",
    shopName: "Bella Napoli Pizzeria",
    location: "F-7 Markaz, Islamabad",
    delivery: ["dine_in", "delivery", "pickup"],
    veg: true,
    featured: true,
    views: 433,
  },
  {
    owner: "marco",
    sub: "Burgers & Fast Food",
    name: "Double Smash Burger with Truffle Fries",
    description:
      "Two 90g smashed beef patties, aged cheddar, caramelised onion, house pickles and garlic aioli in a toasted potato bun. Comes with truffle parmesan fries.",
    images: [px(14773004), px(19709548)],
    price: 12.75,
    ingredients: "Beef, cheddar, potato bun, onion, pickles, aioli, potatoes, truffle oil",
    prep: 15,
    availability: "available",
    shopName: "Bella Napoli Pizzeria",
    location: "F-7 Markaz, Islamabad",
    delivery: ["delivery", "pickup"],
    veg: false,
    featured: false,
    views: 301,
  },
];

const SERVICES = [
  {
    owner: "hamza",
    sub: "Graphic Design",
    title: "Brand Identity & Logo Design Package",
    description:
      "Full identity system: three logo concepts, colour palette, typography, business card and social kit, delivered as editable Figma and print-ready PDF files with two revision rounds.",
    portfolio: [],
    price: 320,
    pricingType: "starting_at",
    location: "Remote · worldwide",
    availability: "Mon–Sat, 9am–7pm (GST)",
    experience: 7,
    phone: "+971 50 118 2244",
    email: "studio@hamzaraza.design",
    booking: "Send your brief and brand references. First concepts land within 5 working days.",
    delivery: ["remote"],
    featured: true,
    views: 389,
  },
  {
    owner: "hamza",
    sub: "Web Development",
    title: "Next.js E-commerce Build with Payments",
    description:
      "Production-grade storefront: catalogue, cart, checkout, order dashboard, SEO and analytics. Deployed on Vercel with a Postgres database, handover docs and 30 days of free fixes.",
    portfolio: [],
    price: 85,
    pricingType: "hourly",
    location: "Remote · Dubai",
    availability: "Weekdays 10am–8pm, weekend slots by request",
    experience: 7,
    phone: "+971 50 118 2244",
    email: "studio@hamzaraza.design",
    booking: "Discovery call first, then a fixed-scope statement of work before any invoice.",
    delivery: ["remote", "onsite"],
    featured: true,
    views: 341,
  },
  {
    owner: "farhan",
    sub: "Electrician",
    title: "Licensed Electrician — Wiring, Panels & Fault Finding",
    description:
      "Certified electrician for home and small-office work: MCB replacement, full rewiring, socket and lighting installs, generator changeover and emergency fault finding.",
    portfolio: [px(27928761), px(37492281)],
    price: 30,
    pricingType: "starting_at",
    location: "Rawalpindi & Islamabad",
    availability: "Daily 8am–10pm, emergency call-outs 24/7",
    experience: 11,
    phone: "+92 300 555 1188",
    email: "bookings@fixithome.pk",
    booking: "Call or message with photos of the fault — most quotes are confirmed the same day.",
    delivery: ["onsite"],
    featured: false,
    views: 276,
  },
];

async function main() {
  const client = await pool.connect();
  try {
    const { rows } = await client.query("select count(*)::int as n from categories");
    if (rows[0].n > 0) {
      console.log("• Database already seeded — skipping.");
      return;
    }

    console.log("• Seeding ZUNAIS SHOP…");
    await client.query("BEGIN");

    const categoryIds = {};
    for (const category of CATEGORIES) {
      const { rows: inserted } = await client.query(
        `insert into categories (marketplace, name, subtitle, description)
         values ($1, $2, $3, $4) returning id`,
        [category.marketplace, category.name, category.subtitle, category.description],
      );
      categoryIds[category.marketplace] = inserted[0].id;
    }

    const subIds = {};
    let order = 0;
    for (const [marketplace, names] of Object.entries(SUBCATEGORIES)) {
      for (const name of names) {
        const slug = `${marketplace}-${slugify(name)}`;
        const { rows: inserted } = await client.query(
          `insert into subcategories (marketplace, category_id, name, slug, description, sort_order, is_active)
           values ($1, $2, $3, $4, $5, $6, true) returning id`,
          [
            marketplace,
            categoryIds[marketplace],
            name,
            slug,
            `${name} — ${marketplace} marketplace on ZUNAIS SHOP`,
            (order += 1),
          ],
        );
        subIds[`${marketplace}:${name}`] = inserted[0].id;
      }
    }

    const userIds = {};
    const password = hashPassword("Zunais@2026");
    const colors = ["#F2A93B", "#E4572E", "#1FA39A", "#6D2B46", "#3F6AD8"];
    let colorIndex = 0;
    for (const person of PEOPLE) {
      const { rows: inserted } = await client.query(
        `insert into users (email, password_hash, name, phone, role, business_name, city, avatar_color, is_blocked)
         values ($1, $2, $3, $4, $5, $6, $7, $8, false) returning id`,
        [
          person.email,
          password,
          person.name,
          person.role === "admin" ? "+1 555 0100" : "+92 300 000 0" + (colorIndex + 1),
          person.role,
          person.businessName,
          person.city,
          colors[(colorIndex += 1) % colors.length],
        ],
      );
      userIds[person.key] = inserted[0].id;
    }

    const listingIds = { products: [], food: [], services: [] };
    for (const item of PRODUCTS) {
      const { rows: inserted } = await client.query(
        `insert into products
          (seller_id, subcategory_id, name, description, images, price, brand, condition, stock, location,
           delivery_options, status, is_featured, views)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'approved',$12,$13) returning id`,
        [
          userIds[item.owner],
          subIds[`products:${item.sub}`],
          item.name,
          item.description,
          JSON.stringify(item.images),
          String(item.price),
          item.brand,
          item.condition,
          item.stock,
          item.location,
          JSON.stringify(item.delivery),
          item.featured,
          item.views,
        ],
      );
      listingIds.products.push(inserted[0].id);
    }

    for (const item of FOOD) {
      const { rows: inserted } = await client.query(
        `insert into food_listings
          (seller_id, subcategory_id, name, description, images, price, ingredients, prep_time_minutes,
           availability, shop_name, location, delivery_options, is_veg, status, is_featured, views)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'approved',$14,$15) returning id`,
        [
          userIds[item.owner],
          subIds[`food:${item.sub}`],
          item.name,
          item.description,
          JSON.stringify(item.images),
          String(item.price),
          item.ingredients,
          item.prep,
          item.availability,
          item.shopName,
          item.location,
          JSON.stringify(item.delivery),
          item.veg,
          item.featured,
          item.views,
        ],
      );
      listingIds.food.push(inserted[0].id);
    }

    for (const item of SERVICES) {
      const { rows: inserted } = await client.query(
        `insert into services
          (provider_id, subcategory_id, title, description, provider_name, portfolio, price, pricing_type,
           location, availability, delivery_options, experience_years, contact_phone, contact_email,
           booking_details, status, is_featured, views)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'approved',$16,$17) returning id`,
        [
          userIds[item.owner],
          subIds[`services:${item.sub}`],
          item.title,
          item.description,
          PEOPLE.find((person) => person.key === item.owner).businessName,
          JSON.stringify(item.portfolio),
          String(item.price),
          item.pricingType,
          item.location,
          item.availability,
          JSON.stringify(item.delivery),
          item.experience,
          item.phone,
          item.email,
          item.booking,
          item.featured,
          item.views,
        ],
      );
      listingIds.services.push(inserted[0].id);
    }

    await client.query("COMMIT");
    console.log("• Seed complete.");
    console.log("  Admin  → admin@zunais.shop / Zunais@2026");
    console.log("  Seller → aisha@zunaismail.com / Zunais@2026");
    console.log("  Buyer  → zara@zunaismail.com / Zunais@2026");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
