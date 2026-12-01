type Photo = {
  src: `/images/${string}.webp`;
  alt: string;
};

export type Category = {
  slug: string;
  name: string;
  description: string;
  photo: Photo;
};

const categories: readonly Category[] = [
  {
    slug: "coffee",
    name: "قهوه",
    description: "اسپرسو، لاته، کاپوچینو و قهوه‌های سرد",
    photo: {
      src: "/images/cappuccino.webp",
      alt: "کاپوچینو با طرح برگ روی فوم شیر",
    },
  },
  {
    slug: "beverages",
    name: "نوشیدنی‌ها",
    description: "نوشیدنی‌های خنک و میوه‌ای",
    photo: {
      src: "/images/berry-hibiscus.webp",
      alt: "نوشیدنی سرخ چای ترش با تمشک",
    },
  },
  {
    slug: "desserts",
    name: "دسرها",
    description: "کیک، شیرینی و کراسان تازه",
    photo: {
      src: "/images/chocolate-cake.webp",
      alt: "کیک لایه‌ای شکلاتی با تمشک",
    },
  },
  {
    slug: "food",
    name: "غذاها",
    description: "ساندویچ‌های گرم و غذاهای سبک",
    photo: {
      src: "/images/chicken-croissant.webp",
      alt: "ساندویچ کراسان با مرغ و سبزیجات",
    },
  },
];

type Allergen = "Milk" | "Wheat" | "Eggs" | "Soy" | "Mustard";
export type IngredientIcon = "coffee" | "milk" | "caramel" | "ice";

export const allergenNames: Record<Allergen, string> = {
  Milk: "شیر",
  Wheat: "گندم",
  Eggs: "تخم‌مرغ",
  Soy: "سویا",
  Mustard: "خردل",
};

export type Product = {
  slug: string;
  category: Category["slug"];
  name: string;
  description: string;
  price: number;
  ingredients: readonly string[];
  allergens: readonly Allergen[];
  photo: Photo;
  signature?: true;
  detailPhoto?: Photo;
  ingredientArt?: Readonly<Record<string, IngredientIcon>>;
};

const products: readonly Product[] = [
  {
    slug: "iced-caramel-latte",
    category: "coffee",
    name: "آیس لاته کارامل",
    description:
      "اسپرسوی دبل با شیر سرد و یخ، همراه با سس کارامل دست‌ساز کافه.",
    price: 185000,
    ingredients: [
      "اسپرسوی دبل",
      "شیر پرچرب",
      "سس کارامل (شکر، خامه، کره و نمک)",
      "یخ",
    ],
    ingredientArt: {
      "اسپرسوی دبل": "coffee",
      "شیر پرچرب": "milk",
      "سس کارامل (شکر، خامه، کره و نمک)": "caramel",
      یخ: "ice",
    },
    allergens: ["Milk"],
    photo: {
      src: "/images/caramel-latte-scene.webp",
      alt: "آیس لاته در لیوان شیار‌دار با یخ و سس کارامل",
    },
    detailPhoto: {
      src: "/images/caramel-detail.webp",
      alt: "نمای نزدیک از سس کارامل خانگی",
    },
    signature: true,
  },
  {
    slug: "cappuccino",
    category: "coffee",
    name: "کاپوچینو",
    description: "اسپرسوی دبل با لایه‌ای ضخیم از کف لطیف شیر.",
    price: 170000,
    ingredients: ["اسپرسوی دبل", "شیر پرچرب"],
    allergens: ["Milk"],
    photo: categories[0].photo,
  },
  {
    slug: "espresso",
    category: "coffee",
    name: "اسپرسو",
    description: "یک شات غلیظ از ترکیب اختصاصی قهوهٔ کافه، با کرمای طلایی.",
    price: 95000,
    ingredients: ["قهوهٔ آسیاب‌شده", "آب تصفیه‌شده"],
    allergens: [],
    photo: {
      src: "/images/espresso.webp",
      alt: "فنجان کوچک اسپرسو با کرمای طلایی",
    },
  },
  {
    slug: "berry-hibiscus-cooler",
    category: "beverages",
    name: "نوشیدنی چای ترش و تمشک",
    description: "چای ترش و تمشک تازه با کمی آب گازدار، سرو شده با یخ.",
    price: 155000,
    ingredients: ["چای ترش", "تمشک", "آب گازدار", "شربت شکر", "یخ"],
    allergens: [],
    photo: categories[1].photo,
  },
  {
    slug: "lemon-mint-soda",
    category: "beverages",
    name: "سودای لیمو و نعناع",
    description: "آب لیموی تازه و برگ نعناع، همراه با آب گازدار و یخ.",
    price: 135000,
    ingredients: ["آب لیمو", "نعناع", "آب گازدار", "شربت شکر", "یخ"],
    allergens: [],
    photo: {
      src: "/images/lemon-mint.webp",
      alt: "لیوان سودای لیمو با نعناع و یخ",
    },
  },
  {
    slug: "chocolate-layer-cake",
    category: "desserts",
    name: "کیک شکلاتی لایه‌ای",
    description: "لایه‌هایی از کیک کاکائویی و گاناش شکلات تلخ، با تمشک تازه.",
    price: 210000,
    ingredients: [
      "آرد گندم",
      "کاکائو",
      "شکلات تلخ (حاوی لسیتین سویا)",
      "تخم‌مرغ",
      "کره",
      "خامه",
      "شکر",
      "تمشک",
    ],
    allergens: ["Wheat", "Eggs", "Milk", "Soy"],
    photo: categories[2].photo,
  },
  {
    slug: "butter-croissant",
    category: "desserts",
    name: "کراسان کره‌ای",
    description: "کراسان با لایه‌های طلایی و ترد و بافتی نرم و کره‌ای درون آن.",
    price: 125000,
    ingredients: ["آرد گندم", "کره", "خمیرمایه", "شکر", "نمک", "رومال تخم‌مرغ"],
    allergens: ["Wheat", "Milk", "Eggs"],
    photo: {
      src: "/images/butter-croissant.webp",
      alt: "کراسان کره‌ای طلایی روی بشقاب تیره",
    },
  },
  {
    slug: "roast-chicken-croissant",
    category: "food",
    name: "کراسان مرغ برشته",
    description: "مرغ برشته، کاهو، گوجه و سس مایونز خردلی در کراسان کره‌ای.",
    price: 265000,
    ingredients: [
      "کراسان کره‌ای (گندم، شیر، تخم‌مرغ)",
      "مرغ برشته",
      "کاهو",
      "گوجه‌فرنگی",
      "مایونز خردلی (تخم‌مرغ و خردل)",
    ],
    allergens: ["Wheat", "Milk", "Eggs", "Mustard"],
    photo: categories[3].photo,
  },
  {
    slug: "sourdough-grilled-cheese",
    category: "food",
    name: "ساندویچ پنیر با نان خمیرترش",
    description:
      "چدار و موزارلای ذوب‌شده میان دو برش نان خمیرترش برشته با کره.",
    price: 235000,
    ingredients: ["نان خمیرترش گندم", "چدار", "موزارلا", "کره"],
    allergens: ["Wheat", "Milk"],
    photo: {
      src: "/images/grilled-cheese.webp",
      alt: "دو برش مثلثی ساندویچ پنیر برشته",
    },
  },
];

const cafe = {
  address: "رشت، خیابان گلسار",
  hours: "هر روز، از ۰۸:۰۰ تا ۲۳:۰۰",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Golsar+Street%2C+Rasht",
  photo: {
    src: "/images/cafe-window.webp",
    alt: "میز چوبی و گل‌های زرد زیر چراغ گرم، کنار پنجرهٔ باران‌خوردهٔ کافه",
  },
} as const;

const gallery = [
  { ...cafe.photo, caption: "میز کنار پنجره" },
  {
    src: "/images/cafe-interior.webp",
    alt: "فضای داخلی کافه با نور گرم و پنجره‌های بلند",
    caption: "فضای کافه",
  },
  {
    src: "/images/butter-croissant.webp",
    alt: "کراسان کره‌ای تازه روی بشقاب تیره",
    caption: "کراسان کره‌ای",
  },
  {
    src: "/images/latte-hero.webp",
    alt: "بخار لاته با طرح برگ در فنجان تیره",
    caption: "از بار قهوه",
  },
  { ...categories[2].photo, caption: "کیک شکلاتی" },
  { ...categories[1].photo, caption: "چای ترش و تمشک" },
];

// Server pages use this interface so a future API transport can replace the sample data.
export const catalog = {
  async listCategories() {
    return categories;
  },
  async getCategory(slug: string) {
    return categories.find((category) => category.slug === slug);
  },
  async listProducts(category?: Category["slug"]) {
    return category
      ? products.filter((product) => product.category === category)
      : products;
  },
  async getProduct(slug: string) {
    return products.find((product) => product.slug === slug);
  },
  async getCafe() {
    return cafe;
  },
  async listGallery() {
    return gallery;
  },
};
