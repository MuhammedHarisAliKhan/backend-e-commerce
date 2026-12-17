export type Marketplace = "products" | "food" | "services";

export const MARKETPLACE_ORDER: Marketplace[] = ["products", "food", "services"];

export type MarketplaceMeta = {
  slug: Marketplace;
  index: string;
  name: string;
  title: string;
  subtitle: string;
  description: string;
  blurb: string;
  icon: "bag" | "utensils" | "briefcase";
  accent: string;
  accentSoft: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  route: string;
  heroImage: string;
  sellerLabel: string;
  actionVerb: string;
  examples: string[];
  deliveryOptions: { value: string; label: string }[];
  rules: string[];
};

export const MARKETPLACES: Record<Marketplace, MarketplaceMeta> = {
  products: {
    slug: "products",
    index: "01",
    name: "Products",
    title: "PRODUCTS",
    subtitle: "Buy and Sell Everything",
    description:
      "All physical products except food and beverages — electronics, fashion, furniture, appliances, vehicles, books, toys and hardware.",
    blurb:
      "A classifieds floor for real goods. Post a listing in under two minutes, negotiate, and hand over the box.",
    icon: "bag",
    accent: "#F2A93B",
    accentSoft: "#FFE7BC",
    textClass: "text-amber",
    bgClass: "bg-amber",
    borderClass: "border-amber",
    route: "/products",
    heroImage: "/images/category-products.jpg",
    sellerLabel: "Seller",
    actionVerb: "Buy",
    examples: [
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
      "Hardware",
    ],
    deliveryOptions: [
      { value: "pickup", label: "Pickup in person" },
      { value: "local", label: "Local delivery" },
      { value: "nationwide", label: "Nationwide shipping" },
      { value: "meetup", label: "Public meetup" },
    ],
    rules: [
      "No food or drink items — those belong in FOOD.",
      "No labour or professional work — that belongs in SERVICES.",
      "Sellers can add, edit and delete their own listings.",
    ],
  },
  food: {
    slug: "food",
    index: "02",
    name: "Food",
    title: "FOOD",
    subtitle: "Order Food and Drinks",
    description:
      "Exclusively edible food and drink items — restaurants, bakeries, grocery shops, home kitchens and beverage counters.",
    blurb:
      "Restaurants, home kitchens, bakeries and grocery shops publish what is cooking right now — with prep time, availability and delivery.",
    icon: "utensils",
    accent: "#E4572E",
    accentSoft: "#FFD9CB",
    textClass: "text-chili",
    bgClass: "bg-chili",
    borderClass: "border-chili",
    route: "/food",
    heroImage: "/images/category-food.jpg",
    sellerLabel: "Kitchen",
    actionVerb: "Order",
    examples: [
      "Biryani",
      "Pizza",
      "Burgers",
      "Fast Food",
      "Desi Food",
      "Bakery Items",
      "Cakes",
      "Sweets",
      "Fruits",
      "Vegetables",
      "Meat",
      "Dairy Products",
      "Snacks",
      "Tea & Coffee",
      "Fresh Juices",
      "Cold Drinks",
    ],
    deliveryOptions: [
      { value: "delivery", label: "Home delivery" },
      { value: "pickup", label: "Takeaway / pickup" },
      { value: "dine_in", label: "Dine-in" },
      { value: "catering", label: "Catering / bulk order" },
    ],
    rules: [
      "Only edible food and beverages are allowed here.",
      "Electronics, clothes, furniture and other goods must go to PRODUCTS.",
      "Each item carries prep time, availability and delivery options.",
    ],
  },
  services: {
    slug: "services",
    index: "03",
    name: "Services",
    title: "SERVICES",
    subtitle: "Find and Hire Professionals",
    description:
      "Exclusively services offered by real people, professionals or service businesses, with portfolios, pricing and reviews.",
    blurb:
      "Real people and service businesses build a provider profile with portfolio, pricing, location, availability, ratings and reviews.",
    icon: "briefcase",
    accent: "#1FA39A",
    accentSoft: "#C6F0EC",
    textClass: "text-teal",
    bgClass: "bg-teal",
    borderClass: "border-teal",
    route: "/services",
    heroImage: "/images/category-services.jpg",
    sellerLabel: "Provider",
    actionVerb: "Hire",
    examples: [
      "Graphic Designing",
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
    deliveryOptions: [
      { value: "onsite", label: "On-site at my place" },
      { value: "remote", label: "Remote / online" },
      { value: "studio", label: "At provider's studio" },
      { value: "both", label: "On-site and remote" },
    ],
    rules: [
      "Services must be delivered by real people or registered businesses.",
      "Physical goods for sale belong in PRODUCTS, edible items in FOOD.",
      "Providers can add, edit and remove their services at any time.",
    ],
  },
};

export const isMarketplace = (value: unknown): value is Marketplace =>
  value === "products" || value === "food" || value === "services";

export const CONDITION_OPTIONS = [
  { value: "new", label: "Brand new" },
  { value: "like_new", label: "Like new" },
  { value: "refurbished", label: "Refurbished" },
  { value: "used", label: "Used" },
] as const;

export const FOOD_AVAILABILITY_OPTIONS = [
  { value: "available", label: "Available now" },
  { value: "pre_order", label: "Pre-order" },
  { value: "sold_out", label: "Sold out" },
] as const;

export const PRICING_TYPE_OPTIONS = [
  { value: "fixed", label: "Fixed price" },
  { value: "hourly", label: "Per hour" },
  { value: "starting_at", label: "Starting at" },
  { value: "custom_quote", label: "Custom quote" },
] as const;

export const LISTING_STATUS_LABEL: Record<string, string> = {
  pending: "Pending review",
  approved: "Live",
  rejected: "Rejected",
  blocked: "Blocked",
};

export const ORDER_STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

/* ------------------------------------------------------------------ *
 * Strict cross-category guard
 * ------------------------------------------------------------------ */

const FOOD_TERMS = [
  "biryani", "pizza", "burger", "fast food", "desi food", "bakery", "cake", "cakes",
  "pastry", "pastries", "sweets", "mithai", "dessert", "fruit", "fruits", "vegetable",
  "vegetables", "meat", "chicken", "beef", "mutton", "fish fry", "dairy", "milk",
  "yogurt", "cheese", "ghee", "snacks", "samosa", "pakora", "kebab", "tikka", "curry",
  "karahi", "haleem", "nihari", "shawarma", "falafel", "sandwich", "noodles", "pasta",
  "lasagna", "rice", "bread", "donut", "cookie", "ice cream", "juice", "juices",
  "smoothie", "chai", "tea", "coffee", "latte", "espresso", "cold drink", "cold drinks",
  "soda", "beverage", "beverages", "edible", "recipe", "meal", "dish", "restaurant",
  "food", "drink", "drinks", "masala", "spices", "pickle", "honey", "jam", "sushi",
  "taco", "bbq", "grill", "tandoor", "falooda", "lassi", "muffin", "chocolate",
];

const PRODUCT_TERMS = [
  "mobile phone", "smartphone", "iphone", "android phone", "laptop", "desktop",
  "computer", "monitor", "keyboard", "mouse", "tablet", "television", "tv led",
  "refrigerator", "fridge", "washing machine", "air conditioner", "microwave",
  "vacuum cleaner", "water dispenser", "generator", "water pump", "camera", "dslr",
  "headphones", "earbuds", "speaker", "sofa", "bed", "mattress", "wardrobe",
  "dining table", "office chair", "furniture", "shirt", "t-shirt", "jeans", "jacket",
  "dress", "sneakers", "shoes", "boots", "sandals", "handbag", "wrist watch",
  "jewellery", "jewelry", "makeup kit", "lipstick", "foundation", "perfume",
  "face cream", "shampoo", "skincare set", "books", "notebook", "stationery",
  "bicycle", "motorbike", "motorcycle", "scooter", "car", "vehicle", "tyres",
  "car battery", "toys", "lego", "drill machine", "hammer", "tool kit", "cement",
  "steel rods", "hardware", "paint bucket", "solar panel", "sewing machine",
  "phone", "gaming console", "power bank", "router",
];

const SERVICE_TERMS = [
  "repair", "repairs", "repairing", "fixing", "installation", "install",
  "maintenance", "servicing", "cleaning", "clean", "laundry", "pest control",
  "gardening", "plumber", "plumbing", "electrician", "electrical work", "carpenter",
  "carpentry", "painter", "house painting", "mechanic", "ac service", "appliance repair",
  "graphic design", "designing", "logo design", "ui design", "web development",
  "website development", "app development", "software development", "programming",
  "developer", "video editing", "photo editing", "photography", "photographer",
  "videography", "digital marketing", "seo", "social media management", "ad campaign",
  "content writing", "copywriting", "translation", "tutoring", "tuition", "teaching",
  "coaching", "instructor", "tailoring", "stitching", "alteration", "beauty service",
  "makeup artist", "hair salon", "massage", "spa", "transportation", "movers",
  "delivery rider", "driver service", "event planning", "catering service",
  "accounting", "bookkeeping", "legal advice", "consultancy", "consulting",
  "freelancer", "hire", "on-site service", "home service", "nursing", "babysitting",
  "interior design", "architect", "renovation", "wedding photography", "service",
  "services", "professional", "expert", "specialist",
];

const TERM_SETS: Record<Marketplace, string[]> = {
  food: FOOD_TERMS,
  products: PRODUCT_TERMS,
  services: SERVICE_TERMS,
};

const MISUSE_HINT: Record<Marketplace, string> = {
  products: "This looks like a physical product.",
  food: "This looks like an edible food or drink item.",
  services: "This looks like a service offered by a professional.",
};

function countMatches(text: string, terms: string[]): string[] {
  const haystack = text.toLowerCase();
  const hits: string[] = [];
  for (const term of terms) {
    const pattern = term.includes(" ")
      ? new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
      : new RegExp(`(^|[^a-z])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i");
    if (pattern.test(haystack)) hits.push(term);
  }
  return hits;
}

export type GuardResult =
  | { ok: true }
  | { ok: false; message: string; suggestedMarketplace: Marketplace; hits: string[] };

export function guardMarketplace(
  marketplace: Marketplace,
  textParts: (string | undefined | null)[],
): GuardResult {
  const text = textParts.filter(Boolean).join(" \n ");
  const ownHits = countMatches(text, TERM_SETS[marketplace]);

  let bestOther: Marketplace | null = null;
  let bestHits: string[] = [];
  for (const candidate of MARKETPLACE_ORDER) {
    if (candidate === marketplace) continue;
    const hits = countMatches(text, TERM_SETS[candidate]);
    if (hits.length > bestHits.length) {
      bestHits = hits;
      bestOther = candidate;
    }
  }

  if (!bestOther) return { ok: true };

  const clearMismatch = ownHits.length === 0 && bestHits.length >= 1;
  const dominantMismatch = bestHits.length >= 2 && bestHits.length > ownHits.length;

  if (clearMismatch || dominantMismatch) {
    const target = MARKETPLACES[bestOther];
    const current = MARKETPLACES[marketplace];
    return {
      ok: false,
      hits: bestHits.slice(0, 6),
      suggestedMarketplace: bestOther,
      message: `${MISUSE_HINT[bestOther]} It cannot be published in ${current.title} — that floor is only for "${current.subtitle}". Move this entry to ${target.name} ("${target.subtitle}"). Matched terms: ${bestHits
        .slice(0, 4)
        .join(", ")}.`,
    };
  }

  return { ok: true };
}

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
