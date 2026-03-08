"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

type RouteKey = "catalog" | "product" | "cart" | "checkout";

type Product = {
  id: string;
  brand: "Nike" | "adidas" | "ASICS" | "New Balance";
  name: string;
  price: number;
  originalPrice?: number;
  category: "Running" | "Lifestyle" | "Training" | "Trail";
  gender: "Hombre" | "Mujer" | "Unisex";
  badge?: string;
  rating: number;
  colors: number;
  sizes: number[];
  description: string;
  image: string;
  sourceUrl: string;
};

type CartItem = {
  product: Product;
  size: number;
  quantity: number;
};

declare global {
  interface Window {
    __abAnalyticsQueue?: Array<Record<string, unknown>>;
    posthog?: {
      capture?: (event: string, properties?: Record<string, unknown>) => void;
    };
    clarity?: (...args: unknown[]) => void;
  }
}

const PRODUCTS: Product[] = [
  {
    id: "adidas-ultraboost-5-black",
    brand: "adidas",
    name: "Ultraboost 5",
    price: 699,
    category: "Running",
    gender: "Hombre",
    badge: "Top ventas",
    rating: 4.8,
    colors: 2,
    sizes: [39, 40, 41, 42, 43],
    description: "Amortiguación premium para running diario.",
    image: "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/daf00970826441cc887c069e9b65bb4b_9366/Zapatillas_Ultraboost_5_Negro_ID8847_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-ultraboost-5/ID8847.html"
  },
  {
    id: "adidas-ultraboost-5-pink",
    brand: "adidas",
    name: "Ultraboost 5",
    price: 699,
    category: "Running",
    gender: "Mujer",
    rating: 4.7,
    colors: 2,
    sizes: [36, 37, 38, 39, 40],
    description: "Versión femenina con alto retorno de energía.",
    image: "https://assets.adidas.com/images/e_trim%3AEAEEEF/c_lpad%2Cw_iw%2Ch_ih/b_rgb%3AEAEEEF/w_180%2Cf_auto%2Cq_auto%2Cfl_lossy%2Cc_fill%2Cg_auto/f624aed62b7249ee807146ec0be24f40_9366/Zapatillas_Ultraboost_5_Rosado_ID8844_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-ultraboost-5/ID8847.html"
  },
  {
    id: "adidas-supernova-rise-blue",
    brand: "adidas",
    name: "Supernova Rise",
    price: 499,
    category: "Running",
    gender: "Hombre",
    badge: "Daily run",
    rating: 4.6,
    colors: 3,
    sizes: [39, 40, 41, 42, 43],
    description: "Comodidad y soporte para carreras diarias.",
    image: "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/a60dd09c810e4ec19d592b249c670695_9366/Zapatillas_de_Running_Supernova_Rise_Azul_IF9837_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-de-running-supernova-rise/IF9837.html"
  },
  {
    id: "adidas-supernova-rise-3-white",
    brand: "adidas",
    name: "Supernova Rise 3 M",
    price: 499,
    category: "Running",
    gender: "Hombre",
    rating: 4.7,
    colors: 3,
    sizes: [39, 40, 41, 42, 43],
    description: "Suela más suave y estable para uso diario.",
    image: "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/9eb8399e544241078f6d2d20e06cd71f_9366/SUPERNOVA_RISE_3_M_Blanco_JP8680_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/supernova-rise-3-m/JP8680.html"
  },
  {
    id: "adidas-boston-12-white",
    brand: "adidas",
    name: "Adizero Boston 12",
    price: 659,
    category: "Running",
    gender: "Hombre",
    badge: "Rápidas",
    rating: 4.7,
    colors: 3,
    sizes: [40, 41, 42, 43, 44],
    description: "Diseñadas para medias y largas distancias.",
    image: "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/76a5051dfe564e58ab12b9d6d4f674f9_9366/Zapatillas_Adizero_Boston_12_Blanco_JI4476_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-adizero-boston-12/JI4476.html"
  },
  {
    id: "adidas-boston-12-grey",
    brand: "adidas",
    name: "Adizero Boston 12",
    price: 659,
    category: "Running",
    gender: "Hombre",
    rating: 4.7,
    colors: 3,
    sizes: [40, 41, 42, 43, 44],
    description: "Entrenamiento veloz con sensación propulsiva.",
    image: "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/959c50a4907640b4b7fd2db73f05dc4d_9366/Zapatillas_Adizero_Boston_12_Plomo_JI4472_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-adizero-boston-12/JI4472.html"
  },
  {
    id: "nike-pegasus-41-olive",
    brand: "Nike",
    name: "Pegasus 41",
    price: 649,
    category: "Running",
    gender: "Hombre",
    badge: "Icono",
    rating: 4.8,
    colors: 4,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Running diario con ReactX y Air Zoom.",
    image: "https://static.nike.com/a/images/t_web_pdp_535_v2/f_auto%2Cu_9ddf04c7-2a9a-4d76-add1-d15af8f0263d%2Cc_scale%2Cfl_relative%2Cw_1.0%2Ch_1.0%2Cfl_layer_apply/5f3867b5-ca3c-4114-8f3c-9cf132c52f79/AIR%2BZOOM%2BPEGASUS%2B41.png",
    sourceUrl: "https://www.nike.com/t/pegasus-41-mens-road-running-shoes-LMhfRGdO/II4472-371"
  },
  {
    id: "nike-vomero-18-black",
    brand: "Nike",
    name: "Vomero 18",
    price: 699,
    category: "Running",
    gender: "Hombre",
    badge: "Premium",
    rating: 4.8,
    colors: 5,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Máxima amortiguación para running cómodo.",
    image: "https://static.nike.com/a/images/t_web_pdp_535_v2/f_auto%2Cu_9ddf04c7-2a9a-4d76-add1-d15af8f0263d%2Cc_scale%2Cfl_relative%2Cw_1.0%2Ch_1.0%2Cfl_layer_apply/98f29f0c-d5ca-407f-9dac-cdf4bb39a4c4/NIKE%2BVOMERO%2B18.png",
    sourceUrl: "https://www.nike.com/t/vomero-18-mens-road-running-shoes-extra-wide-NzWnvcC8"
  },
  {
    id: "nike-structure-26-white",
    brand: "Nike",
    name: "Structure 26",
    price: 629,
    category: "Running",
    gender: "Hombre",
    rating: 4.6,
    colors: 4,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Mayor estabilidad para corredores que buscan soporte.",
    image: "https://static.nike.com/a/images/t_web_pdp_535_v2/f_auto%2Cu_9ddf04c7-2a9a-4d76-add1-d15af8f0263d%2Cc_scale%2Cfl_relative%2Cw_1.0%2Ch_1.0%2Cfl_layer_apply/cb81dc56-fc1e-4e3a-83ac-c4476dace3b8/NIKE%2BSTRUCTURE%2B26.png",
    sourceUrl: "https://www.nike.com/t/structure-26-mens-road-running-shoes-extra-wide-M4sx9fru"
  },
  {
    id: "nike-journey-run-white",
    brand: "Nike",
    name: "Journey Run",
    price: 429,
    category: "Running",
    gender: "Hombre",
    rating: 4.4,
    colors: 4,
    sizes: [39, 40, 41, 42, 43],
    description: "Espuma alta y sensación suave para uso diario.",
    image: "https://static.nike.com/a/images/t_web_pdp_535_v2/f_auto%2Cu_9ddf04c7-2a9a-4d76-add1-d15af8f0263d%2Cc_scale%2Cfl_relative%2Cw_1.0%2Ch_1.0%2Cfl_layer_apply/76886d51-8600-4faf-98d7-e8529f8d90dd/NIKE%2BJOURNEY%2BRUN.png",
    sourceUrl: "https://www.nike.com/t/journey-run-mens-road-running-shoes-J7Vp29"
  },
  {
    id: "nike-journey-run-black",
    brand: "Nike",
    name: "Journey Run",
    price: 429,
    category: "Running",
    gender: "Hombre",
    rating: 4.4,
    colors: 4,
    sizes: [39, 40, 41, 42, 43],
    description: "Versión negra para entrenamiento ligero.",
    image: "https://static.nike.com/a/images/t_PDP_144_v1/f_auto%2Cq_auto%3Aeco/51617258-d7d7-43ce-b2b2-74da0c9e0352/NIKE%2BJOURNEY%2BRUN.png",
    sourceUrl: "https://www.nike.com/t/journey-run-mens-road-running-shoes-J7Vp29"
  },
  {
    id: "nike-vomero-18-white",
    brand: "Nike",
    name: "Vomero 18",
    price: 699,
    category: "Running",
    gender: "Hombre",
    rating: 4.8,
    colors: 5,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Colorway claro con máxima amortiguación.",
    image: "https://static.nike.com/a/images/t_PDP_144_v1/f_auto%2Cq_auto%3Aeco/9b6f6f1d-56bb-4c94-bb15-d24da76f606f/NIKE%2BVOMERO%2B18.png",
    sourceUrl: "https://www.nike.com/t/vomero-18-mens-road-running-shoes-extra-wide-NzWnvcC8"
  },
  {
    id: "adidas-ultraboost-5-black-2",
    brand: "adidas",
    name: "Ultraboost 5",
    price: 699,
    category: "Running",
    gender: "Hombre",
    rating: 4.8,
    colors: 2,
    sizes: [39, 40, 41, 42, 43],
    description: "Amortiguación y comodidad para ciudad y running.",
    image: "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/daf00970826441cc887c069e9b65bb4b_9366/Zapatillas_Ultraboost_5_Negro_ID8847_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-ultraboost-5/ID8847.html"
  },
  {
    id: "adidas-boston-12-white-2",
    brand: "adidas",
    name: "Adizero Boston 12",
    price: 659,
    category: "Running",
    gender: "Hombre",
    rating: 4.7,
    colors: 3,
    sizes: [40, 41, 42, 43, 44],
    description: "Estabilidad y velocidad para rodajes exigentes.",
    image: "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/76a5051dfe564e58ab12b9d6d4f674f9_9366/Zapatillas_Adizero_Boston_12_Blanco_JI4476_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-adizero-boston-12/JI4476.html"
  },
  {
    id: "adidas-supernova-rise-blue-2",
    brand: "adidas",
    name: "Supernova Rise",
    price: 499,
    category: "Running",
    gender: "Hombre",
    rating: 4.6,
    colors: 3,
    sizes: [39, 40, 41, 42, 43],
    description: "Modelo cómodo para sumar kilómetros cada semana.",
    image: "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/a60dd09c810e4ec19d592b249c670695_9366/Zapatillas_de_Running_Supernova_Rise_Azul_IF9837_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-de-running-supernova-rise/IF9837.html"
  },
  {
    id: "nike-pegasus-41-olive-2",
    brand: "Nike",
    name: "Pegasus 41",
    price: 649,
    category: "Running",
    gender: "Hombre",
    rating: 4.8,
    colors: 4,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Un clásico para correr y caminar todos los días.",
    image: "https://static.nike.com/a/images/t_web_pdp_535_v2/f_auto%2Cu_9ddf04c7-2a9a-4d76-add1-d15af8f0263d%2Cc_scale%2Cfl_relative%2Cw_1.0%2Ch_1.0%2Cfl_layer_apply/5f3867b5-ca3c-4114-8f3c-9cf132c52f79/AIR%2BZOOM%2BPEGASUS%2B41.png",
    sourceUrl: "https://www.nike.com/t/pegasus-41-mens-road-running-shoes-LMhfRGdO/II4472-371"
  },
  {
    id: "nike-structure-26-white-2",
    brand: "Nike",
    name: "Structure 26",
    price: 629,
    category: "Running",
    gender: "Hombre",
    rating: 4.6,
    colors: 4,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Soporte firme y transición estable.",
    image: "https://static.nike.com/a/images/t_web_pdp_535_v2/f_auto%2Cu_9ddf04c7-2a9a-4d76-add1-d15af8f0263d%2Cc_scale%2Cfl_relative%2Cw_1.0%2Ch_1.0%2Cfl_layer_apply/cb81dc56-fc1e-4e3a-83ac-c4476dace3b8/NIKE%2BSTRUCTURE%2B26.png",
    sourceUrl: "https://www.nike.com/t/structure-26-mens-road-running-shoes-extra-wide-M4sx9fru"
  },
  {
    id: "adidas-supernova-rise-3-white-2",
    brand: "adidas",
    name: "Supernova Rise 3 M",
    price: 499,
    category: "Running",
    gender: "Hombre",
    rating: 4.7,
    colors: 3,
    sizes: [39, 40, 41, 42, 43],
    description: "Pisada suave y estable para entrenamientos diarios.",
    image: "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/9eb8399e544241078f6d2d20e06cd71f_9366/SUPERNOVA_RISE_3_M_Blanco_JP8680_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/supernova-rise-3-m/JP8680.html"
  },
  {
    id: "nike-vomero-18-black-2",
    brand: "Nike",
    name: "Vomero 18",
    price: 699,
    category: "Running",
    gender: "Hombre",
    rating: 4.8,
    colors: 5,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Runner de máximo confort para tiradas largas.",
    image: "https://static.nike.com/a/images/t_web_pdp_535_v2/f_auto%2Cu_9ddf04c7-2a9a-4d76-add1-d15af8f0263d%2Cc_scale%2Cfl_relative%2Cw_1.0%2Ch_1.0%2Cfl_layer_apply/98f29f0c-d5ca-407f-9dac-cdf4bb39a4c4/NIKE%2BVOMERO%2B18.png",
    sourceUrl: "https://www.nike.com/t/vomero-18-mens-road-running-shoes-extra-wide-NzWnvcC8"
  },
  {
    id: "adidas-boston-12-grey-2",
    brand: "adidas",
    name: "Adizero Boston 12",
    price: 659,
    category: "Running",
    gender: "Hombre",
    rating: 4.7,
    colors: 3,
    sizes: [40, 41, 42, 43, 44],
    description: "Perfil reactivo para ritmo y fondo.",
    image: "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/959c50a4907640b4b7fd2db73f05dc4d_9366/Zapatillas_Adizero_Boston_12_Plomo_JI4472_HM1.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-adizero-boston-12/JI4472.html"
  }
];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    maximumFractionDigits: 0,
  }).format(value);

function slugify(input: string) {
  return input.toLowerCase().replace(/\s+/g, "-");
}

function makeProductImage(product: Product) {
  const brandPalette: Record<Product["brand"], { bg: string; accent: string; text: string }> = {
    Nike: { bg: "#111111", accent: "#f97316", text: "#ffffff" },
    adidas: { bg: "#0f172a", accent: "#60a5fa", text: "#ffffff" },
    ASICS: { bg: "#1e3a8a", accent: "#fde68a", text: "#ffffff" },
    "New Balance": { bg: "#7f1d1d", accent: "#fecaca", text: "#ffffff" },
  };

  const palette = brandPalette[product.brand];
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${palette.bg}"/>
        <stop offset="100%" stop-color="#f8fafc"/>
      </linearGradient>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#0f172a" flood-opacity="0.18"/>
      </filter>
    </defs>
    <rect width="1200" height="900" fill="url(#bg)" rx="40"/>
    <circle cx="1000" cy="140" r="150" fill="${palette.accent}" opacity="0.22"/>
    <circle cx="180" cy="760" r="180" fill="${palette.accent}" opacity="0.18"/>
    <g filter="url(#shadow)">
      <path d="M180 560 C320 510, 430 455, 560 420 C665 392, 770 410, 892 452 L1022 496 C1058 508, 1080 532, 1080 559 C1080 604, 1038 640, 978 640 L395 640 C304 640, 226 618, 180 560 Z" fill="#ffffff"/>
      <path d="M244 555 C363 523, 466 476, 576 447 C670 423, 760 438, 860 474 L949 506 C982 518, 1000 533, 1000 551 C1000 576, 973 594, 932 594 L411 594 C338 594, 280 582, 244 555 Z" fill="${palette.accent}" opacity="0.35"/>
      <path d="M370 425 C428 395, 498 383, 561 386 C625 389, 689 410, 745 448 L838 510" fill="none" stroke="${palette.bg}" stroke-width="14" stroke-linecap="round" opacity="0.30"/>
      <path d="M270 620 L998 620" stroke="#cbd5e1" stroke-width="16" stroke-linecap="round"/>
      <path d="M319 637 C348 681, 412 714, 483 714 L891 714 C954 714, 1003 683, 1018 637" fill="#e2e8f0"/>
      <path d="M392 506 L510 545 L625 497 L740 552" fill="none" stroke="${palette.bg}" stroke-width="16" stroke-linecap="round" opacity="0.55"/>
      <path d="M416 515 L538 555" fill="none" stroke="#ffffff" stroke-width="7" opacity="0.95"/>
    </g>
    <text x="76" y="104" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="${palette.text}" opacity="0.92">${product.brand}</text>
    <text x="76" y="152" font-family="Arial, Helvetica, sans-serif" font-size="54" font-weight="800" fill="${palette.text}">${product.name}</text>
    <text x="76" y="205" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="${palette.text}" opacity="0.82">${product.category} · ${product.gender}</text>
    <text x="76" y="828" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="${palette.text}" opacity="0.86">${formatCurrency(product.price)}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function track(event: string, payload: Record<string, unknown> = {}) {
  const body = {
    event,
    payload,
    path: typeof window !== "undefined" ? window.location.pathname : "/",
    ts: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    window.__abAnalyticsQueue = window.__abAnalyticsQueue || [];
    window.__abAnalyticsQueue.push(body);
    window.posthog?.capture?.(event, payload);
    window.clarity?.("event", event);
    console.log("[AB_TRACK]", body);
  }
}

export default function Page() {
  const [route, setRoute] = useState<RouteKey>("catalog");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState<string>("Todas");
  const [sortBy, setSortBy] = useState<string>("featured");
  const [email, setEmail] = useState("");
  const sessionStart = useRef<number>(Date.now());
  const routeStart = useRef<number>(Date.now());
  const routeRef = useRef<RouteKey>("catalog");
  const maxScroll = useRef<number>(0);
  const scrollMilestones = useRef(new Set<number>());

  const filteredProducts = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    let results = PRODUCTS.filter((p) => {
      const brandMatch = brandFilter === "Todas" || p.brand === brandFilter;
      const textMatch =
        !normalized ||
        [p.name, p.brand, p.description, p.category].join(" ").toLowerCase().includes(normalized);
      return brandMatch && textMatch;
    });

    switch (sortBy) {
      case "price-asc":
        results = [...results].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        results = [...results].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        results = [...results].sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return results;
  }, [search, brandFilter, sortBy]);

  const cartItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingCost = subtotal > 500 ? 0 : 19;
  const total = Math.max(0, subtotal + shippingCost);

  const goToRoute = (nextRoute: RouteKey, context: Record<string, unknown> = {}) => {
    const now = Date.now();
    track("route_exit", {
      from_route: route,
      time_on_route_seconds: Math.round((now - routeStart.current) / 1000),
      ...context,
    });
    routeStart.current = now;
    setRoute(nextRoute);
    track("route_enter", { to_route: nextRoute, ...context });
  };

  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    setSelectedSize(product.sizes[0]);
    track("product_click", {
      from_route: route,
      product_id: product.id,
      brand: product.brand,
      price: product.price,
      source_url: product.sourceUrl,
    });
    goToRoute("product", {
      conversion_step: "catalog_to_product",
      product_id: product.id,
    });
  };

  const addSelectedProductToCart = (navigateToCart = false) => {
    if (!selectedProduct || !selectedSize) return;

    if (navigateToCart) {
      track("go_to_cart_from_product", {
        product_id: selectedProduct.id,
        brand: selectedProduct.brand,
        size: selectedSize,
      });
      goToRoute("cart", {
        conversion_step: "product_to_cart",
        product_id: selectedProduct.id,
      });
      return;
    }

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === selectedProduct.id && item.size === selectedSize
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === selectedProduct.id && item.size === selectedSize
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product: selectedProduct, size: selectedSize, quantity: 1 }];
    });

    track("add_to_cart", {
      product_id: selectedProduct.id,
      brand: selectedProduct.brand,
      size: selectedSize,
      navigate_to_cart: false,
    });
  };

  const removeFromCart = (productId: string, size: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.size === size
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );

    track("remove_from_cart", { product_id: productId, size });
  };

  const beginCheckout = () => {
    track("begin_checkout", {
      items: cart.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
        size: item.size,
      })),
      subtotal,
      shipping_method: "delivery",
      conversion_step: "cart_to_checkout",
    });
    goToRoute("checkout", { conversion_step: "cart_to_checkout" });
  };

  const submitCheckout = () => {
    track("checkout_submit", {
      email,
      shipping_method: "delivery",
      cart_items: cartItems,
      subtotal,
      shipping_cost: shippingCost,
      total,
      NOTE: "Evento listo para ser interceptado por PostHog, GTM o endpoint propio. No procesa pago real.",
    });

    alert("Solicitud de compra enviada. Revisa la consola para ver el tracking.");
  };

  useEffect(() => {
    track("session_start", {
      experiment_variant: "control",
      device_type: window.innerWidth < 768 ? "mobile" : "desktop",
      viewport_w: window.innerWidth,
      viewport_h: window.innerHeight,
      referrer: document.referrer || "direct",
    });

    track("route_enter", { to_route: "catalog", landing: true });

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      track("ui_click", {
        text: target?.textContent?.trim()?.slice(0, 80) || "",
        tag: target?.tagName || "unknown",
        id: target?.id || "",
        classes: target?.className || "",
      });
    };

    const onScroll = () => {
      const scrollTop = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const depth = height > 0 ? Math.round((scrollTop / height) * 100) : 100;
      maxScroll.current = Math.max(maxScroll.current, depth);

      [25, 50, 75, 90].forEach((milestone) => {
        if (depth >= milestone && !scrollMilestones.current.has(milestone)) {
          scrollMilestones.current.add(milestone);
          track("scroll_depth", { route: routeRef.current, milestone });
        }
      });
    };

    const onBeforeUnload = () => {
      track("session_end", {
        session_seconds: Math.round((Date.now() - sessionStart.current) / 1000),
        max_scroll_depth: maxScroll.current,
        last_route: routeRef.current,
      });
    };

    window.addEventListener("click", onClick, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      window.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  useEffect(() => {
    track("catalog_impression", {
      visible_products: filteredProducts.length,
      search,
      brand_filter: brandFilter,
      sort_by: sortBy,
    });
  }, [filteredProducts.length, search, brandFilter, sortBy]);

  const brands = ["Todas", "Nike", "adidas", "ASICS", "New Balance"];

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>SneakerLab</h1>
          <p style={styles.subtitle}>
            Encuentra zapatillas para running, training y uso diario de las principales marcas.
          </p>
        </div>

        <div style={styles.headerActions}>
          <button style={styles.navButtonSecondary} onClick={() => goToRoute("catalog")}>
            Catálogo
          </button>
          <button style={styles.navButtonPrimary} onClick={() => goToRoute("cart")}>
            Carrito ({cartItems})
          </button>
        </div>
      </header>

      {route === "catalog" && (
        <>
          <section style={styles.filtersBar}>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por marca, modelo o categoría"
              style={styles.input}
            />

            <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} style={styles.select}>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={styles.select}>
              <option value="featured">Destacados</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
              <option value="rating">Mejor rating</option>
            </select>
          </section>

          <section style={styles.grid}>
            {filteredProducts.map((product) => (
              <article key={product.id} style={styles.card}>
                <button style={styles.imageButton} onClick={() => openProduct(product)}>
                  <img src={makeProductImage(product)} alt={product.name} style={styles.productImage} />
                </button>

                <div style={styles.cardBody}>
                  <div style={styles.cardTopRow}>
                    <span style={styles.brand}>{product.brand}</span>
                    {product.badge ? <span style={styles.badge}>{product.badge}</span> : null}
                  </div>

                  <button style={styles.productNameButton} onClick={() => openProduct(product)}>
                    {product.name}
                  </button>

                  <p style={styles.description}>{product.description}</p>

                  <div style={styles.metaRow}>
                    <span>⭐ {product.rating}</span>
                    <span>{product.colors} colores</span>
                    <span>{product.gender}</span>
                  </div>

                  <div style={styles.priceRow}>
                    <strong>{formatCurrency(product.price)}</strong>
                    {product.originalPrice ? (
                      <span style={styles.oldPrice}>{formatCurrency(product.originalPrice)}</span>
                    ) : null}
                  </div>

                  <div style={styles.cardFooter}>
                    <button style={styles.secondaryButton} onClick={() => openProduct(product)}>
                      Ver ficha
                    </button>
                    <a
                      href={product.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={styles.linkButton}
                      onClick={() =>
                        track("outbound_product_source_click", {
                          product_id: product.id,
                          source_url: product.sourceUrl,
                        })
                      }
                    >
                      Ver referencia
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      {route === "product" && selectedProduct && (
        <section style={styles.productLayout}>
          <div style={styles.productGalleryBox}>
            <img src={makeProductImage(selectedProduct)} alt={selectedProduct.name} style={styles.productHeroImage} />
          </div>

          <div style={styles.productInfoBox}>
            <p style={styles.brand}>{selectedProduct.brand}</p>
            <h2 style={styles.productTitle}>{selectedProduct.name}</h2>
            <p style={styles.description}>{selectedProduct.description}</p>

            <div style={styles.metaRow}>
              <span>⭐ {selectedProduct.rating}</span>
              <span>{selectedProduct.colors} colores</span>
              <span>{selectedProduct.category}</span>
            </div>

            <p style={styles.bigPrice}>{formatCurrency(selectedProduct.price)}</p>

            <div>
              <p style={styles.label}>Talla</p>
              <div style={styles.sizeGrid}>
                {selectedProduct.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => {
                      setSelectedSize(size);
                      track("size_select", {
                        product_id: selectedProduct.id,
                        size,
                      });
                    }}
                    style={{
                      ...styles.sizeButton,
                      ...(selectedSize === size ? styles.sizeButtonActive : {}),
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.productActions}>
              <button style={styles.primaryButton} onClick={() => addSelectedProductToCart(false)}>
                Agregar al carrito
              </button>
              <button
                style={styles.secondaryButtonStrong}
                onClick={() => addSelectedProductToCart(true)}
              >
                Ir al carrito
              </button>
            </div>
          </div>
        </section>
      )}

      {route === "cart" && (
        <section style={styles.cartLayout}>
          <div style={styles.cartBox}>
            <h2 style={styles.sectionTitle}>Carrito</h2>
            {cart.length === 0 ? (
              <div style={styles.emptyState}>
                <p>Aún no agregaste productos.</p>
                <button style={styles.primaryButton} onClick={() => goToRoute("catalog")}>
                  Volver al catálogo
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div key={`${item.product.id}-${item.size}`} style={styles.cartItem}>
                  <img src={makeProductImage(item.product)} alt={item.product.name} style={styles.cartImage} />
                  <div style={{ flex: 1 }}>
                    <strong>{item.product.name}</strong>
                    <p style={styles.mutedText}>{item.product.brand} · Talla {item.size}</p>
                    <p style={styles.mutedText}>Cantidad: {item.quantity}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <strong>{formatCurrency(item.product.price * item.quantity)}</strong>
                    <div>
                      <button
                        style={styles.smallLinkButton}
                        onClick={() => removeFromCart(item.product.id, item.size)}
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <aside style={styles.summaryBox}>
            <h3 style={styles.sectionTitle}>Resumen</h3>
            <div style={styles.summaryRow}>
              <span>Productos</span>
              <span>{cartItems}</span>
            </div>
            <div style={styles.summaryRow}>
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div style={styles.summaryRow}>
              <span>Despacho a domicilio</span>
              <span>{formatCurrency(shippingCost)}</span>
            </div>
            <div style={{ ...styles.summaryRow, fontWeight: 700, fontSize: 18 }}>
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>

            <div style={styles.deliveryBox}>
              <strong>Despacho estándar</strong>
              <p style={styles.mutedText}>Entrega estimada entre 2 y 4 días hábiles.</p>
            </div>

            <button disabled={cart.length === 0} style={styles.primaryButton} onClick={beginCheckout}>
              Continuar al pago
            </button>
          </aside>
        </section>
      )}

      {route === "checkout" && (
        <section style={styles.checkoutLayout}>
          <div style={styles.checkoutBox}>
            <h2 style={styles.sectionTitle}>Despacho</h2>
            <div style={styles.formGrid}>
              <div>
                <label style={styles.label}>Correo</label>
                <input
                  style={styles.input}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    track("field_change", { field: "email" });
                  }}
                  placeholder="correo@ejemplo.com"
                />
              </div>
              <div>
                <label style={styles.label}>Nombre</label>
                <input style={styles.input} placeholder="Nombre completo" />
              </div>
              <div>
                <label style={styles.label}>Teléfono</label>
                <input style={styles.input} placeholder="999 999 999" />
              </div>
              <div>
                <label style={styles.label}>Dirección</label>
                <input style={styles.input} placeholder="Av. Ejemplo 123" />
              </div>
              <div>
                <label style={styles.label}>Distrito</label>
                <input style={styles.input} placeholder="Miraflores" />
              </div>
              <div>
                <label style={styles.label}>Referencia</label>
                <input style={styles.input} placeholder="Piso, oficina o referencia" />
              </div>
            </div>

            <button style={styles.primaryButton} onClick={submitCheckout}>
              Confirmar solicitud
            </button>
          </div>

          <aside style={styles.summaryBox}>
            <h3 style={styles.sectionTitle}>Tu orden</h3>
            {cart.map((item) => (
              <div key={slugify(`${item.product.id}-${item.size}`)} style={styles.summaryRow}>
                <span>
                  {item.product.name} x{item.quantity}
                </span>
                <span>{formatCurrency(item.product.price * item.quantity)}</span>
              </div>
            ))}
            <hr style={styles.hr} />
            <div style={styles.summaryRow}>
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div style={styles.summaryRow}>
              <span>Despacho</span>
              <span>{formatCurrency(shippingCost)}</span>
            </div>
            <div style={{ ...styles.summaryRow, fontWeight: 700 }}>
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </aside>
        </section>
      )}
    </main>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f6f7fb",
    color: "#111827",
    fontFamily: "Inter, Arial, sans-serif",
    padding: "24px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: "24px",
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: 24,
    padding: 20,
    boxShadow: "0 12px 30px rgba(17, 24, 39, 0.06)",
  },
  title: { margin: "0 0 6px", fontSize: "clamp(28px, 4vw, 42px)" },
  subtitle: { maxWidth: 760, margin: 0, color: "#4b5563", lineHeight: 1.5, fontSize: 16 },
  headerActions: { display: "flex", gap: 12, flexWrap: "wrap" },
  filtersBar: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1fr",
    gap: 12,
    marginBottom: 20,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 16,
  },
  card: {
    background: "white",
    borderRadius: 24,
    overflow: "hidden",
    border: "1px solid #e5e7eb",
    boxShadow: "0 12px 30px rgba(17, 24, 39, 0.06)",
    display: "flex",
    flexDirection: "column",
  },
  imageButton: { border: 0, background: "#eef2ff", padding: 0, cursor: "pointer" },
  productImage: { width: "100%", height: 240, objectFit: "cover", display: "block" },
  cardBody: { padding: 16, display: "grid", gap: 10 },
  cardTopRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 },
  brand: { color: "#4f46e5", fontWeight: 700, fontSize: 13, margin: 0 },
  badge: {
    background: "#eef2ff",
    color: "#3730a3",
    fontSize: 12,
    borderRadius: 999,
    padding: "4px 10px",
  },
  productNameButton: {
    background: "transparent",
    border: 0,
    padding: 0,
    textAlign: "left",
    fontWeight: 700,
    fontSize: 18,
    cursor: "pointer",
    color: "#111827",
  },
  description: { margin: 0, color: "#4b5563", lineHeight: 1.5 },
  metaRow: { display: "flex", flexWrap: "wrap", gap: 10, color: "#6b7280", fontSize: 13 },
  priceRow: { display: "flex", alignItems: "center", gap: 10, fontSize: 20 },
  oldPrice: { color: "#9ca3af", textDecoration: "line-through", fontSize: 14 },
  cardFooter: { display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" },
  productLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.2fr) minmax(320px, 0.8fr)",
    gap: 20,
  },
  productGalleryBox: {
    background: "white",
    borderRadius: 24,
    border: "1px solid #e5e7eb",
    padding: 20,
  },
  productHeroImage: { width: "100%", height: 520, objectFit: "cover", borderRadius: 18 },
  productInfoBox: {
    background: "white",
    borderRadius: 24,
    border: "1px solid #e5e7eb",
    padding: 24,
    display: "grid",
    gap: 16,
    alignContent: "start",
  },
  productTitle: { margin: 0, fontSize: 32 },
  bigPrice: { margin: 0, fontSize: 34, fontWeight: 800 },
  label: { margin: 0, fontWeight: 700, fontSize: 14 },
  sizeGrid: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 },
  sizeButton: {
    border: "1px solid #d1d5db",
    background: "white",
    borderRadius: 12,
    padding: "10px 14px",
    cursor: "pointer",
  },
  sizeButtonActive: { background: "#111827", color: "white", borderColor: "#111827" },
  productActions: { display: "flex", gap: 12, flexWrap: "wrap" },
  mutedText: { color: "#6b7280", margin: 0, lineHeight: 1.5 },
  cartLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 2fr) minmax(320px, 1fr)",
    gap: 20,
  },
  cartBox: {
    background: "white",
    borderRadius: 24,
    border: "1px solid #e5e7eb",
    padding: 24,
  },
  sectionTitle: { marginTop: 0, marginBottom: 16 },
  emptyState: {
    minHeight: 220,
    display: "grid",
    placeItems: "center",
    textAlign: "center",
    gap: 10,
  },
  cartItem: {
    display: "grid",
    gridTemplateColumns: "96px 1fr auto",
    gap: 16,
    alignItems: "center",
    padding: "14px 0",
    borderBottom: "1px solid #f3f4f6",
  },
  cartImage: { width: 96, height: 96, objectFit: "cover", borderRadius: 16 },
  summaryBox: {
    background: "white",
    borderRadius: 24,
    border: "1px solid #e5e7eb",
    padding: 24,
    alignSelf: "start",
    display: "grid",
    gap: 14,
  },
  summaryRow: { display: "flex", justifyContent: "space-between", gap: 14 },
  deliveryBox: {
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    padding: 14,
    borderRadius: 16,
    display: "grid",
    gap: 4,
  },
  checkoutLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 2fr) minmax(320px, 1fr)",
    gap: 20,
  },
  checkoutBox: {
    background: "white",
    borderRadius: 24,
    border: "1px solid #e5e7eb",
    padding: 24,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 14,
    marginBottom: 18,
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid #d1d5db",
    fontSize: 14,
    boxSizing: "border-box",
  },
  select: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid #d1d5db",
    fontSize: 14,
    background: "white",
  },
  navButtonPrimary: {
    border: 0,
    background: "#111827",
    color: "white",
    borderRadius: 16,
    padding: "14px 20px",
    fontWeight: 800,
    fontSize: 16,
    cursor: "pointer",
    boxShadow: "0 10px 24px rgba(17,24,39,0.20)",
  },
  navButtonSecondary: {
    border: "2px solid #111827",
    background: "white",
    color: "#111827",
    borderRadius: 16,
    padding: "14px 20px",
    fontWeight: 800,
    fontSize: 16,
    cursor: "pointer",
  },
  primaryButton: {
    border: 0,
    background: "#111827",
    color: "white",
    borderRadius: 14,
    padding: "12px 16px",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondaryButton: {
    border: "1px solid #d1d5db",
    background: "white",
    color: "#111827",
    borderRadius: 14,
    padding: "12px 16px",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondaryButtonStrong: {
    border: "2px solid #111827",
    background: "white",
    color: "#111827",
    borderRadius: 14,
    padding: "12px 16px",
    fontWeight: 800,
    cursor: "pointer",
  },
  linkButton: {
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #d1d5db",
    color: "#111827",
    borderRadius: 14,
    padding: "12px 16px",
    fontWeight: 700,
  },
  smallLinkButton: {
    marginTop: 8,
    background: "transparent",
    border: 0,
    color: "#dc2626",
    cursor: "pointer",
    padding: 0,
  },
  hr: { border: 0, borderTop: "1px solid #e5e7eb", width: "100%" },
};
