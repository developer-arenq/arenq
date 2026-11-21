
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiChevronLeft,
  FiChevronRight,
  FiImage,
} from "react-icons/fi";

/* ==========================================
   CONFIG
========================================== */

const API_URL = "/api/products/featured/new_arrival";
const FALLBACK_IMAGE = "/placeholder.jpg";
const IMAGE_BASE_URL = "";

/* ==========================================
   IMAGE HELPERS
========================================== */

const extractImage = (value) => {
  if (!value) return "";

  if (typeof value === "string") return value.trim();

  if (Array.isArray(value)) {
    for (const item of value) {
      const result = extractImage(item);
      if (result) return result;
    }
    return "";
  }

  if (typeof value === "object") {
    return extractImage(
      value.secure_url ||
      value.url ||
      value.src ||
      value.path ||
      value.image ||
      value.location ||
      ""
    );
  }

  return "";
};

const normalizeImageUrl = (value) => {
  const path = extractImage(value);

  if (!path) return "";

  if (
    /^https?:\/\//i.test(path) ||
    /^data:image\//i.test(path) ||
    /^blob:/i.test(path)
  ) {
    return path;
  }

  if (path.startsWith("//")) return `https:${path}`;

  const cleanPath = path.replace(/^\/+/, "");

  if (IMAGE_BASE_URL) {
    return `${IMAGE_BASE_URL.replace(/\/+$/, "")}/${cleanPath}`;
  }

  return `/${cleanPath}`;
};

const getProductImages = (product) => {
  const values = [];

  if (Array.isArray(product?.images)) {
    values.push(...product.images);
  } else if (product?.images) {
    values.push(product.images);
  }

  values.push(
    product?.main_image,
    product?.image,
    product?.thumbnail,
    product?.featured_image
  );

  return [...new Set(values.map(normalizeImageUrl).filter(Boolean))];
};

/* ==========================================
   PRODUCT IMAGE
========================================== */

const ProductImage = ({ product }) => {
  const images = getProductImages(product);

  const [imageIndex, setImageIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  const currentImage = images[imageIndex] || FALLBACK_IMAGE;

  const handleError = () => {
    console.error("Product image failed:", {
      name: product?.name,
      url: currentImage,
    });

    if (imageIndex < images.length) {
      setImageIndex((prev) => prev + 1);
    } else {
      setFailed(true);
    }
  };

  return (
    <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-white p-2 sm:p-3">
      {!failed ? (
        <img
          key={currentImage}
          src={currentImage}
          alt={product?.alt_text || product?.name || "ARENQ Product"}
          decoding="async"
          className="block h-full w-full max-h-full max-w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
          onError={handleError}
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-1 text-slate-400">
          <FiImage size={24} />
          <span className="text-[9px]">Image unavailable</span>
        </div>
      )}
    </div>
  );
};

/* ==========================================
   COMPACT PRODUCT CARD
========================================== */

const CollectionCard = ({ product }) => {
  const title = product?.name || product?.title || "ARENQ Product";

  const productUrl = product?.slug
    ? `/products/${product.slug}`
    : "/shop";

  return (
    <Link
      href={productUrl}
      className="group relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-[#0A528F]/30 hover:shadow-md sm:rounded-xl"
    >
      <div className="relative">
        <ProductImage product={product} />

        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-50 text-[#0A528F] shadow-sm transition-colors group-hover:bg-[#0A528F] group-hover:text-white sm:right-2 sm:top-2 sm:h-6 sm:w-6">
          <FiArrowUpRight size={12} />
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between border-t border-slate-100 px-2 py-2 sm:px-3 sm:py-2.5">
        <div>
          <p className="mb-1 text-[8px] font-bold tracking-widest text-[#0A528F] sm:text-[9px]">
            ARENQ
          </p>

          <h3 className="line-clamp-2 min-h-[30px] break-words text-[10px] font-semibold leading-[15px] text-[#002240] transition-colors group-hover:text-[#0A528F] sm:min-h-[34px] sm:text-[12px] sm:leading-[17px]">
            {title}
          </h3>
        </div>

        <div className="mt-2 flex items-center justify-between gap-1 border-t border-slate-100 pt-2">
          <span className="text-[9px] font-semibold text-[#0A528F] sm:text-[10px]">
            View Details
          </span>

          <FiArrowRight className="shrink-0 text-[10px] text-[#0A528F] transition-transform group-hover:translate-x-1" />
        </div>
      </div>

      <div className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-[#FFB600] transition-transform duration-300 group-hover:scale-x-100" />
    </Link>
  );
};

/* ==========================================
   COMPACT SKELETON
========================================== */

const CollectionSkeleton = () => (
  <div className="h-full w-full animate-pulse overflow-hidden rounded-lg border border-slate-200 bg-white sm:rounded-xl">
    <div className="aspect-square bg-slate-100" />

    <div className="space-y-2 p-2 sm:p-3">
      <div className="h-2 w-10 rounded bg-slate-100" />
      <div className="h-3 w-full rounded bg-slate-100" />
      <div className="h-3 w-3/4 rounded bg-slate-100" />
      <div className="mt-3 h-2 w-16 rounded bg-slate-100" />
    </div>
  </div>
);

/* ==========================================
   MAIN COMPONENT
========================================== */

const FreshStock = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const scrollRef = useRef(null);

  /* FETCH PRODUCTS */

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Products API failed: ${response.status}`);
        }

        const data = await response.json();

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
          ? data.products
          : Array.isArray(data?.data)
          ? data.data
          : [];

        if (!controller.signal.aborted) {
          setProducts(list.slice(-20).reverse());
        }
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("FreshStock error:", err);

        if (!controller.signal.aborted) {
          setError("Unable to load products.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, []);

  /* UPDATE ARROWS */

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;

    if (!el) return;

    setCanScrollLeft(el.scrollLeft > 5);

    setCanScrollRight(
      el.scrollLeft + el.clientWidth < el.scrollWidth - 5
    );
  }, []);

  useEffect(() => {
    updateScrollButtons();

    const el = scrollRef.current;
    if (!el) return;

    let observer;

    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateScrollButtons);
      observer.observe(el);
    }

    window.addEventListener("resize", updateScrollButtons);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [products, loading, updateScrollButtons]);

  /* SLIDER NAVIGATION */

  const scrollProducts = (direction) => {
    const el = scrollRef.current;
    if (!el) return;

    const amount = el.clientWidth * 0.8;

    el.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  /* CARD WIDTH
     Mobile: 2 cards
     Tablet: 4 cards
     Laptop: 5 cards
     Desktop: 6 cards
  */

  const cardWidth =
    "flex-none w-[calc((100%-8px)/2)] sm:w-[calc((100%-36px)/4)] lg:w-[calc((100%-48px)/5)] xl:w-[calc((100%-60px)/6)] snap-start";

  return (
    <section className="w-full max-w-full overflow-hidden bg-white py-6 sm:py-8 lg:py-10">
      <div className="relative mx-auto w-full max-w-[1500px] px-3 sm:px-6 lg:px-8">

        {/* HEADER */}

        <div className="mb-4 flex items-end justify-between gap-3 sm:mb-5">
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="h-[3px] w-5 rounded bg-[#FFB600]" />

              <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A528F] sm:text-[10px]">
                Explore ARENQ
              </span>
            </div>

            <h2 className="text-[20px] font-bold tracking-tight text-[#002240] sm:text-[27px] lg:text-[32px]">
              Our Collection
            </h2>

            <p className="mt-1 hidden text-[13px] text-slate-500 sm:block">
              Discover our advanced energy solutions.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0A528F] px-3 py-2 text-[10px] font-semibold text-white transition-colors hover:bg-[#073B68] sm:px-4 sm:text-xs"
          >
            View All
            <FiArrowUpRight size={13} />
          </Link>
        </div>

        {/* SLIDER */}

        <div className="relative w-full min-w-0">

          {/* LEFT ARROW */}

          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollProducts("left")}
              aria-label="Previous products"
              className="absolute left-0 top-[40%] z-20 hidden h-9 w-9 -translate-x-1/3 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0A528F] shadow-md transition-colors hover:bg-[#0A528F] hover:text-white sm:flex"
            >
              <FiChevronLeft size={19} />
            </button>
          )}

          {/* PRODUCT ROW */}

          <div
            ref={scrollRef}
            onScroll={updateScrollButtons}
            className="arenq-product-slider flex w-full min-w-0 items-stretch gap-3 sm:gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth snap-x snap-mandatory pb-2"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {loading
              ? Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className={cardWidth}>
                    <CollectionSkeleton />
                  </div>
                ))
              : products.map((product, index) => (
                  <div
                    key={product._id || product.slug || index}
                    className={cardWidth}
                  >
                    <CollectionCard product={product} />
                  </div>
                ))}
          </div>

          {/* RIGHT ARROW */}

          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollProducts("right")}
              aria-label="Next products"
              className="absolute right-0 top-[40%] z-20 hidden h-9 w-9 translate-x-1/3 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0A528F] shadow-md transition-colors hover:bg-[#0A528F] hover:text-white sm:flex"
            >
              <FiChevronRight size={19} />
            </button>
          )}

          {/* EMPTY STATE */}

          {!loading && (error || products.length === 0) && (
            <div className="w-full rounded-lg bg-slate-50 py-10 text-center">
              <p className="text-sm text-slate-500">
                {error || "No products available right now."}
              </p>
            </div>
          )}
        </div>

        {!loading && products.length > 2 && (
          <p className="mt-1 text-center text-[9px] text-slate-400 sm:hidden">
            Swipe to explore more products
          </p>
        )}
      </div>
    </section>
  );
};

export default FreshStock;
