export type Product = {
  id: string;
  sku: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  images: string[];
  color: string;
  stock: number;
  flags: string[];
  description: string;
  sizes: string[];
  sold?: number;
};

export const PRODUCTS: Product[] = [
  {
    id: "1",
    sku: "FL-OS-014",
    name: "Textured Charcoal Overshirt",
    price: 2499,
    originalPrice: 2999,
    category: "Casual Wear",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80",
    ],
    color: "Obsidian Charcoal",
    stock: 18,
    flags: ["New Arrival", "Featured"],
    description: "Structured heavyweight brushed-twill overshirt designed for clean layering over tees or knitwear. Features dual chest flap pockets, matte tonal buttons, and a relaxed boxy drape.",
    sizes: ["S","M","L","XL"],
    sold: 42,
  },
  {
    id: "2",
    sku: "FL-SH-021",
    name: "Mandarin Linen Shirt",
    price: 1899,
    category: "Shirts",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop&q=80",
    ],
    color: "Warm Stone",
    stock: 24,
    flags: ["Trending"],
    description: "Breathable linen blend with mandarin collar, perfect for coastal evenings and city refinement.",
    sizes: ["S","M","L","XL"],
    sold: 38,
  },
  {
    id: "3",
    sku: "FL-TS-008",
    name: "Heavyweight Essential Tee",
    price: 1199,
    category: "T-Shirts",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=80",
    ],
    color: "Jet Black",
    stock: 36,
    flags: [],
    description: "Heavyweight 280 GSM combed cotton crewneck with boxy streetwear drape.",
    sizes: ["S","M","L","XL"],
    sold: 31,
  },
  {
    id: "4",
    sku: "FL-TR-033",
    name: "Tailored Pleated Trousers",
    price: 2299,
    category: "Jeans & Trousers",
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1507680434567-5739c80be1ac?w=800&auto=format&fit=crop&q=80",
    ],
    color: "Obsidian",
    stock: 0,
    flags: [],
    description: "Tailored pleated trousers with straight-fit denim structure and refined drape.",
    sizes: ["S","M","L","XL"],
    sold: 26,
  },
  {
    id: "5",
    sku: "FL-SH-019",
    name: "Olive Structured Shirt",
    price: 1799,
    category: "Shirts",
    image: "https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=800&auto=format&fit=crop&q=80",
    ],
    color: "Olive Dusk",
    stock: 14,
    flags: [],
    description: "Structured shirt with hidden placket and architectural shoulder.",
    sizes: ["S","M","L","XL"],
    sold: 19,
  },
  {
    id: "6",
    sku: "FL-JK-007",
    name: "Layered Studio Jacket",
    price: 3199,
    category: "Casual Wear",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80",
    ],
    color: "Studio Black",
    stock: 9,
    flags: ["New Arrival"],
    description: "Layered studio jacket with technical quilting and matte hardware.",
    sizes: ["S","M","L","XL"],
    sold: 12,
  },
  {
    id: "7",
    sku: "FL-TS-012",
    name: "Boxy Mock Neck Tee",
    price: 1399,
    category: "T-Shirts",
    image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&auto=format&fit=crop&q=80",
    images: ["https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80"],
    color: "Bone",
    stock: 22,
    flags: ["Trending"],
    description: "Boxy mock neck with dropped shoulders and heavyweight drape.",
    sizes: ["S","M","L","XL"],
    sold: 17,
  },
  {
    id: "8",
    sku: "FL-JN-004",
    name: "Straight-Fit Raw Denim",
    price: 2799,
    category: "Jeans & Trousers",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop&q=80",
    images: ["https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&auto=format&fit=crop&q=80"],
    color: "Raw Indigo",
    stock: 16,
    flags: [],
    description: "Straight-fit raw denim with selvedge detail and tailored hem.",
    sizes: ["S","M","L","XL"],
    sold: 21,
  },
];

export const COLLECTIONS = [
  { id: "casual", title: "CASUAL WEAR", pieces: 14, desc: "Textured overshirts, relaxed layers, and effortless weekend silhouettes.", image: "https://images.unsplash.com/photo-1488161628813-04466f872be2?w=600&auto=format&fit=crop&q=80", accent: "CAPSULE 01" },
  { id: "shirts", title: "SHIRTS", pieces: 18, desc: "Crisp poplin, breathable linen, and mandarin-collar tailored shirts.", image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80", accent: "CAPSULE 02" },
  { id: "tshirts", title: "T-SHIRTS", pieces: 12, desc: "Heavyweight 280 GSM combed cotton crewnecks and boxy streetwear drops.", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&auto=format&fit=crop&q=80", accent: "CAPSULE 03" },
  { id: "jeans", title: "JEANS & TROUSERS", pieces: 16, desc: "Tailored pleated trousers, straight-fit denim, and structured chinos.", image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&auto=format&fit=crop&q=80", accent: "CAPSULE 04" },
];
