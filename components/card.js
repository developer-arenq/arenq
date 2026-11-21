
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Link from "next/link";
import { FaArrowRight, FaImage } from "react-icons/fa";

/* =====================================
   IMAGE URL HELPER
===================================== */

const FALLBACK_IMAGE = "/placeholder.jpg";

const normalizeImage = (value) => {
  if (!value) return "";

  if (typeof value === "object") {
    if (Array.isArray(value)) {
      return normalizeImage(value[0]);
    }

    return normalizeImage(
      value.secure_url ||
      value.url ||
      value.src ||
      value.path ||
      value.image
    );
  }

  if (typeof value !== "string") return "";

  const path = value.trim();

  if (!path) return "";

  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:") ||
    path.startsWith("blob:")
  ) {
    return path;
  }

  if (path.startsWith("//")) {
    return `https:${path}`;
  }

  return `/${path.replace(/^\/+/, "")}`;
};

/* =====================================
   GET ALL PRODUCT IMAGES
===================================== */

const getProductImages = (product) => {
  const candidates = [
    ...(Array.isArray(product?.images)
      ? product.images
      : product?.images
        ? [product.images]
        : []),

    product?.main_image,
    product?.image,
    product?.thumbnail,
  ];

  return [
    ...new Set(
      candidates.map(normalizeImage).filter(Boolean)
    ),
  ];
};

/* =====================================
   PRODUCT COMPONENT
===================================== */

const Product = ({ product }) => {
  const [imageIndex, setImageIndex] = useState(0);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  if (!product) return null;

  const title =
    product?.name ||
    product?.title ||
    "Product";

  const slug = product?.slug;

  const altText =
    product?.alt_text ||
    title;

  const images = getProductImages(product);

  const imageUrl =
    images[imageIndex] || FALLBACK_IMAGE;

  const productUrl = slug
    ? `/products/${slug}`
    : "/shop";

  /* IMAGE ERROR HANDLER */

  const handleImageError = () => {
    console.error("Product image failed:", {
      title,
      imageUrl,
      images: product?.images,
      main_image: product?.main_image,
      image: product?.image,
    });

    if (imageIndex < images.length) {
      setImageIndex((prev) => prev + 1);
    } else {
      setFallbackFailed(true);
    }
  };

  return (
    <div className="w-full h-full min-w-0">
      <Link
        href={productUrl}
        className="
          group
          relative
          flex
          flex-col
          w-full
          h-full
          overflow-hidden
          rounded-xl
          sm:rounded-2xl
          bg-white
          border
          border-slate-200
          shadow-sm
          hover:shadow-lg
          hover:border-[#0A528F]/30
          transition-all
          duration-300
        "
      >
        {/* PRODUCT IMAGE */}

        <div
          className="
            relative
            w-full
            aspect-square
            overflow-hidden
            bg-[#F8FAFC]
            flex
            items-center
            justify-center
            p-2
            sm:p-4
            lg:p-5
          "
        >
          {!fallbackFailed ? (

            <img
              src={imageUrl}
              alt={altText}
              loading="eager"
              style={{
                display: "block",
                width: "100%",
                height: "100%",
                objectFit: "contain",
                visibility: "visible",
                opacity: 1,
              }}
              onLoad={(e) => {
                console.log("IMAGE LOADED:", {
                  url: e.currentTarget.currentSrc,
                  width: e.currentTarget.naturalWidth,
                  height: e.currentTarget.naturalHeight,
                });
              }}
              onError={(e) => {
                console.error("IMAGE FAILED:", {
                  url: e.currentTarget.currentSrc,
                  product,
                });
              }}
            />

          ) : (
            <div
              className="
                flex
                flex-col
                items-center
                justify-center
                gap-2
                text-slate-400
              "
            >
              <FaImage className="text-3xl" />

              <span className="text-[10px]">
                Image unavailable
              </span>
            </div>
          )}

          {/* TOP ICON */}

          <span
            className="
              absolute
              top-2
              right-2
              sm:top-3
              sm:right-3
              flex
              items-center
              justify-center
              w-6
              h-6
              sm:w-8
              sm:h-8
              rounded-full
              bg-white
              shadow-sm
              text-[#0A528F]
              transition-all
              duration-300
              group-hover:bg-[#0A528F]
              group-hover:text-white
            "
          >
            <FaArrowRight
              className="text-[10px] sm:text-xs -rotate-45"
            />
          </span>
        </div>

        {/* PRODUCT DETAILS */}

        <div
          className="
            flex
            flex-1
            flex-col
            justify-between
            px-2.5
            py-3
            sm:px-4
            sm:py-4
            border-t
            border-slate-100
          "
        >
          {/* BRAND */}

          <div>
            <p
              className="
                text-[9px]
                sm:text-[10px]
                font-bold
                tracking-widest
                text-[#0A528F]
                mb-1
              "
            >
              ARENQ
            </p>

            {/* PRODUCT TITLE */}

            <h3
              className="
                text-[11px]
                leading-[16px]
                sm:text-[13px]
                sm:leading-[19px]
                lg:text-[14px]
                lg:leading-[21px]
                font-semibold
                text-[#002240]
                line-clamp-2
                min-h-[32px]
                sm:min-h-[38px]
                lg:min-h-[42px]
                break-words
                transition-colors
                group-hover:text-[#0A528F]
              "
              style={{
                fontFamily: "var(--font-body)",
              }}
            >
              {title}
            </h3>
          </div>

          {/* VIEW DETAILS */}

          <div
            className="
              flex
              items-center
              justify-between
              gap-2
              mt-3
              pt-2.5
              border-t
              border-slate-100
            "
          >
            <span
              className="
                text-[10px]
                sm:text-xs
                font-semibold
                text-[#0A528F]
              "
            >
              View Details
            </span>

            <FaArrowRight
              className="
                text-[11px]
                sm:text-xs
                text-[#0A528F]
                shrink-0
                transition-transform
                duration-300
                group-hover:translate-x-1
              "
            />
          </div>
        </div>

        {/* BRAND ACCENT */}

        <div
          className="
            absolute
            bottom-0
            left-0
            w-full
            h-[3px]
            bg-[#FFB600]
            scale-x-0
            origin-left
            transition-transform
            duration-300
            group-hover:scale-x-100
          "
        />
      </Link>
    </div>
  );
};

export default Product;
