export interface ProductTier {
  label: string;
  units: number;
  unitPrice: number;
}

export interface CatalogProduct {
  id: string;
  name: string;
  taglineTop: string;
  taglineBottom: string;
  category: "Skincare" | "Audio & Tech" | "Accessories" | "Footwear";
  wholesalePrice: number;
  msrp: number;
  moq: string;
  imageSrc: string;
  blendMultiply?: boolean;
  staggerClass: string;
  description: string;
  highlights: [string, string, string];
  tiers: ProductTier[];
  editorialStamp: [string, string];
}

export const CATALOG_ITEMS: CatalogProduct[] = [
  {
    id: "thornfield-cream",
    name: "Thornfield Body Cream",
    taglineTop: "Top Selling",
    taglineBottom: "Daily Skincare.",
    category: "Skincare",
    wholesalePrice: 22.0,
    msrp: 54.0,
    moq: "Min 12 units",
    imageSrc: "/images/thornfield-jar.png",
    staggerClass: "lg:mt-8 lg:min-h-[390px]",
    description:
      "Fast-moving natural body cream ready for Amazon FBA and retail shelves. Comes sealed with clean brand invoices for easy listing.",
    highlights: [
      "100% genuine brand stock",
      "Ready for Amazon FBA",
      "High repeat customer demand",
    ],
    tiers: [
      { label: "12+", units: 12, unitPrice: 22.0 },
      { label: "24+", units: 24, unitPrice: 20.0 },
      { label: "50+", units: 50, unitPrice: 18.0 },
      { label: "100+", units: 100, unitPrice: 16.5 },
    ],
    editorialStamp: ["Ready to", "Sell."],
  },
  {
    id: "headphones",
    name: "Studio Wireless Headphones",
    taglineTop: "High Demand",
    taglineBottom: "Wireless Audio.",
    category: "Audio & Tech",
    wholesalePrice: 48.0,
    msrp: 129.0,
    moq: "Min 24 units",
    imageSrc: "/images/wholesale/headphones.png",
    staggerClass: "lg:-mt-2 lg:min-h-[430px]",
    description:
      "Popular wireless headphones with strong profit margins and year-round Amazon demand. Packed in retail boxes ready for fast shipping.",
    highlights: [
      "Strong 60%+ profit margin",
      "Retail-ready sealed boxes",
      "Fast dispatch to Amazon",
    ],
    tiers: [
      { label: "24+", units: 24, unitPrice: 48.0 },
      { label: "50+", units: 50, unitPrice: 44.0 },
      { label: "100+", units: 100, unitPrice: 40.0 },
      { label: "250+", units: 250, unitPrice: 37.5 },
    ],
    editorialStamp: ["Built to", "Sell."],
  },
  {
    id: "watch",
    name: "Heritage Leather Watch",
    taglineTop: "Classic",
    taglineBottom: "Gift Favorite.",
    category: "Accessories",
    wholesalePrice: 36.5,
    msrp: 95.0,
    moq: "Min 20 units",
    imageSrc: "/images/wholesale/smartwatch.png",
    staggerClass: "lg:mt-4 lg:min-h-[410px]",
    description:
      "Stylish everyday watch with genuine leather strap and gift-box packaging. Great seller on Amazon and online retail stores.",
    highlights: [
      "Gift-ready presentation box",
      "Low return rate",
      "Authorized brand supply",
    ],
    tiers: [
      { label: "20+", units: 20, unitPrice: 36.5 },
      { label: "40+", units: 40, unitPrice: 33.5 },
      { label: "80+", units: 80, unitPrice: 30.5 },
      { label: "150+", units: 150, unitPrice: 28.0 },
    ],
    editorialStamp: ["Easy", "Margin."],
  },
  {
    id: "sunglasses",
    name: "Classic Matte Sunglasses",
    taglineTop: "Lightweight",
    taglineBottom: "Best Seller.",
    category: "Accessories",
    wholesalePrice: 16.0,
    msrp: 45.0,
    moq: "Min 36 units",
    imageSrc: "/images/wholesale/sunglasses.png",
    staggerClass: "lg:mt-10 lg:min-h-[385px]",
    description:
      "Lightweight, low-FBA-fee sunglasses with UV protection and carry pouch. Ideal for quick stock turnover and bundle deals.",
    highlights: [
      "Low Amazon shipping fees",
      "UV400 sun protection",
      "Includes branded pouch",
    ],
    tiers: [
      { label: "36+", units: 36, unitPrice: 16.0 },
      { label: "72+", units: 72, unitPrice: 14.5 },
      { label: "144+", units: 144, unitPrice: 13.0 },
      { label: "300+", units: 300, unitPrice: 11.5 },
    ],
    editorialStamp: ["Fast", "Mover."],
  },
  {
    id: "sneakers",
    name: "Court Edition Sneakers",
    taglineTop: "Everyday",
    taglineBottom: "Street Footwear.",
    category: "Footwear",
    wholesalePrice: 52.0,
    msrp: 135.0,
    moq: "Min 18 units",
    imageSrc: "/images/wholesale/sneaker.png",
    staggerClass: "lg:mt-0 lg:min-h-[425px]",
    description:
      "Clean everyday sneakers available in full size runs. Sourced directly from verified suppliers with authentic brand paperwork.",
    highlights: [
      "Full range of sizes",
      "100% authentic stock",
      "High retail value",
    ],
    tiers: [
      { label: "18+", units: 18, unitPrice: 52.0 },
      { label: "36+", units: 36, unitPrice: 48.0 },
      { label: "72+", units: 72, unitPrice: 44.5 },
      { label: "150+", units: 150, unitPrice: 41.0 },
    ],
    editorialStamp: ["Stock", "Ready."],
  },
  {
    id: "speaker",
    name: "Echo Smart Speaker",
    taglineTop: "Smart Home",
    taglineBottom: "Top Pick.",
    category: "Audio & Tech",
    wholesalePrice: 34.0,
    msrp: 89.0,
    moq: "Min 15 units",
    imageSrc: "/images/wholesale/tumbler.png",
    staggerClass: "lg:mt-6 lg:min-h-[395px]",
    description:
      "Compact smart speaker with clear 360° sound and easy setup. A reliable top-performing tech item for wholesale buyers.",
    highlights: [
      "Clear 360° room sound",
      "Fast-moving electronics",
      "Worldwide power support",
    ],
    tiers: [
      { label: "15+", units: 15, unitPrice: 34.0 },
      { label: "30+", units: 30, unitPrice: 31.0 },
      { label: "60+", units: 60, unitPrice: 28.5 },
      { label: "120+", units: 120, unitPrice: 26.0 },
    ],
    editorialStamp: ["Smart", "Profit."],
  },
];
