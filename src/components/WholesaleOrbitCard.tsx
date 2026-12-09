import Image from "next/image";

export interface WholesaleProduct {
  id: string;
  name: string;
  category: string;
  moq: string;
  imageSrc: string;
  blendMultiply?: boolean;
}

export const WHOLESALE_PRODUCTS: WholesaleProduct[] = [
  {
    id: "headphones",
    name: "Studio Wireless Headphones",
    category: "Audio Electronics",
    moq: "Wholesale · 24+ units",
    imageSrc: "/images/wholesale/headphones.png",
  },
  {
    id: "watch",
    name: "Heritage Leather Watch",
    category: "Minimalist Timepiece",
    moq: "Wholesale · 20+ units",
    imageSrc: "/images/wholesale/smartwatch.png",
  },
  {
    id: "sunglasses",
    name: "Classic Matte Sunglasses",
    category: "UV400 Eyewear",
    moq: "Wholesale · 36+ units",
    imageSrc: "/images/wholesale/sunglasses.png",
  },
  {
    id: "sneakers",
    name: "Court Edition Sneakers",
    category: "Lifestyle Footwear",
    moq: "Wholesale · 18+ units",
    imageSrc: "/images/wholesale/sneaker.png",
  },
  {
    id: "speaker",
    name: "Echo Smart Speaker",
    category: "Smart Home Audio",
    moq: "Wholesale · 15+ units",
    imageSrc: "/images/wholesale/tumbler.png",
  },
];

export function WholesaleProductCard({
  product,
}: {
  product: WholesaleProduct;
}) {
  return (
    <div className="group flex w-[104px] flex-col items-center rounded-xl border border-[#151513]/10 bg-[#ECECE8]/95 p-2 text-center shadow-[0_12px_30px_rgba(21,21,19,0.1)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 hover:border-[#2F5220]/35 hover:shadow-[0_18px_38px_rgba(21,21,19,0.16)] sm:w-[158px] sm:rounded-2xl sm:p-3.5">
      <div className="relative flex h-14 w-full items-center justify-center overflow-hidden rounded-lg bg-[#E3E3DF] p-1.5 sm:h-24 sm:rounded-xl sm:p-2">
        <Image
          src={product.imageSrc}
          alt={product.name}
          width={300}
          height={300}
          sizes="(max-width: 640px) 104px, 160px"
          className={`h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 ${
            product.blendMultiply ? "mix-blend-multiply" : ""
          }`}
        />
      </div>
      <p className="mt-1.5 line-clamp-2 text-[9.5px] font-semibold leading-tight tracking-[-0.01em] text-[#151513] sm:mt-2.5 sm:text-[12.5px]">
        {product.name}
      </p>
      <p className="mt-0.5 hidden text-[10px] text-[#54544E] sm:block">
        {product.category}
      </p>
      <span className="mt-1 inline-block rounded-full bg-[#2F5220]/10 px-1.5 py-0.5 text-[8px] font-medium text-[#2F5220] sm:mt-1.5 sm:px-2 sm:text-[9.5px]">
        {product.moq}
      </span>
    </div>
  );
}
