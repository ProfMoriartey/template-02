import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { findProduct, site } from "@/content/site";
import { FinalCta } from "@/components/sections/FinalCta";
import { ProductHero } from "@/components/product/ProductHero";
import { ProductBrief } from "@/components/product/ProductBrief";
import { ProductFigures } from "@/components/product/ProductFigures";
import { ResultChart } from "@/components/product/ResultChart";
import { IngredientList } from "@/components/product/IngredientList";
import { ProductGallery } from "@/components/product/ProductGallery";
import { HowToUse } from "@/components/product/HowToUse";
import { PairsSlider } from "@/components/product/PairsSlider";
import { FloatingPill } from "@/components/product/FloatingPill";

/** One page per product in site.products, built at build time. */
export function generateStaticParams() {
  return site.products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = findProduct(slug);
  if (!p) return {};
  return { title: `${p.name} · ${site.name}`, description: p.intro };
}

/**
 * Every product is prerendered in full at build time (generateStaticParams). The URL is read inside
 * a Suspense boundary, as Next asks, so the page's shell never waits on it.
 */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<main id="main" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) notFound();
  const pairs = product.pairs.map(findProduct).filter((p) => p !== undefined);

  return (
    <main id="main">
      <ProductHero product={product} />
      <ProductBrief product={product} />
      <ProductFigures product={product} />
      <ResultChart result={product.result} />
      <IngredientList items={product.ingredients} />
      <ProductGallery images={product.gallery} />
      <HowToUse product={product} />
      <PairsSlider products={pairs} />
      <FinalCta />
      <FloatingPill
        name={product.name}
        price={product.price}
        link={{ label: site.productPage.shopLabel, href: product.shopUrl }}
        newTabLabel={site.productPage.newTab}
        heroId="product-hero"
        endId="contact"
      />
    </main>
  );
}
