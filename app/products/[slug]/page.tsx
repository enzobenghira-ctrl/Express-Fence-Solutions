import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import { getProductBySlug, productsData, specRows, type ProductLine } from "@/lib/products-data";
import { getComposition } from "@/lib/composition-data";
import { SITE } from "@/lib/site-config";
import SiteShell from "@/components/funnel/SiteShell";
import Hero from "@/components/funnel/Hero";
import TrustStrip from "@/components/funnel/TrustStrip";
import FeatureGrid from "@/components/funnel/FeatureGrid";
import ProjectGallery from "@/components/funnel/ProjectGallery";
import SpecTable, { visibleRows } from "@/components/funnel/SpecTable";
import MaterialComposition from "@/components/funnel/MaterialComposition";
import WpcMaterialGuide from "@/components/funnel/WpcMaterialGuide";
import { TodoNote } from "@/components/funnel/FactText";
import { SHOW_TODOS, isVisible } from "@/lib/facts";
import Link from "next/link";
import FAQ from "@/components/funnel/FAQ";
import FactText from "@/components/funnel/FactText";
import { isPageReady } from "@/lib/content-readiness";
import { productFaqs } from "@/lib/product-faqs";
import { PRODUCT_WARRANTY } from "@/lib/warranty-content";
import { todo } from "@/lib/facts";
import ProductFunnelCTA from "@/components/funnel/ProductFunnelCTA";
import ProductViewTracker from "@/components/funnel/ProductViewTracker";

interface Props {
  params: { slug: string };
}

// Brief §7: one "Download spec sheet (PDF)" per product, in public/specs/ ([TODO: files]).
// Set a product's path (e.g. "/specs/wpc-fencing.pdf") once its PDF is uploaded.
const SPEC_SHEET: Record<string, string | null> = {};

// Brief §7: the container pools page grows from one line to a full page — content waits on EFS.
const POOL_SECTIONS = [
  { title: "Sizes", body: todo("container pool sizes") },
  { title: "What's included", body: todo("what a container pool package includes") },
  { title: "Pairs with your fence and pergola", body: todo("how the pool pairs with WPC fence, decking and pergola") },
  { title: "Timeline", body: todo("container pool timeline, from order to swimming") },
];

const linkStyle = { fontFamily: "var(--font-dm-sans)", fontSize: 15, fontWeight: 600, color: "var(--accent-text)" } as const;

// /get-a-quote project type for each product, so "Get a Home Quote" arrives pre-selected.
const QUOTE_TYPE: Record<string, string> = {
  "wpc-fencing": "fence",
  "wpc-pergolas": "pergola",
  "wpc-cladding": "cladding",
  "wpc-decking": "decking",
  gates: "gate",
  "aluminum-fences": "fence",
  "aluminum-gates": "gate",
  "aluminum-pergolas": "pergola",
  "container-pools": "container-pool",
};

const SCHEMA_CATEGORY: Record<ProductLine, string> = {
  wpc: "Wood plastic composite (WPC) outdoor products",
  aluminum: "Aluminum outdoor products",
  pool: "Container pools",
};

export function generateStaticParams() {
  return productsData.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const product = getProductBySlug(params.slug);
  if (!product) return {};
  // Brief §9: ≤ 60-character title, ≤ 155-character description, og/twitter from this page.
  return pageMeta({
    title: `${product.name} in South Florida | Express Fence Solutions`,
    description: `${product.desc} Installed for homeowners and supplied to contractors across ${SITE.serviceAreaShort}.`,
    path: `/products/${product.slug}`,
    image: { url: product.heroImage, alt: product.heroAlt ?? product.alt },
  });
}

export default function ProductPage({ params }: Props) {
  const product = getProductBySlug(params.slug);
  if (!product) notFound();
  // The composition chart is WPC-only; other lines skip it entirely, even on previews.
  const isWpc = product.line === "wpc";
  const composition = isWpc ? getComposition(product.slug) : null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.desc,
    image: `${SITE.url}${product.heroImage}`,
    category: SCHEMA_CATEGORY[product.line],
    brand: { "@type": "Brand", name: SITE.name },
  };

  return (
    <SiteShell>
      <ProductViewTracker name={product.name} />
      <main>
        <Hero
          eyebrow={product.tagline}
          title={product.name}
          subtitle={product.overview.join(" ")}
          image={{ src: product.heroImage, alt: product.heroAlt ?? product.alt }}
        />
        <TrustStrip />
        <FeatureGrid eyebrow="Why homeowners choose it" title={`The benefits of ${product.name}`} items={product.benefits} background="background" />
        {product.gallery.length > 0 && <ProjectGallery eyebrow="Gallery" title={product.name} photos={product.gallery} />}

        {/* Composition + specs: confirmed content only in production; the whole section drops out if there's none. */}
        {(composition || visibleRows(specRows(product)).length > 0 || product.installGuide || SHOW_TODOS) && (
          <section className="efs-section" style={{ background: "var(--surface)" }}>
            <div style={{ maxWidth: 820, margin: "0 auto" }}>
              {isWpc && <MaterialComposition productName={product.name} composition={composition} />}
              {composition && <WpcMaterialGuide productName={product.name} composition={composition} />}
              <SpecTable title="Specifications" caption={`${product.name} specifications`} rows={specRows(product)} />
              {(SPEC_SHEET[product.slug] || SHOW_TODOS) && (
                <p style={{ marginTop: 20 }}>
                  {SPEC_SHEET[product.slug] ? (
                    <a href={SPEC_SHEET[product.slug]!} download className="efs-btn efs-btn--secondary efs-btn--sm" style={{ background: "var(--white)" }}>
                      Download spec sheet (PDF)
                    </a>
                  ) : (
                    <TodoNote>{`spec sheet PDF for ${product.name} in public/specs/`}</TodoNote>
                  )}
                </p>
              )}
              {/* Brief §3: the product's own manufacturer warranty line, linking to /warranty. Products
                  without a confirmed warranty show nothing (a TODO on previews). */}
              {PRODUCT_WARRANTY[product.slug] ? (
                <p style={{ ...linkStyle, marginTop: 16 }}>
                  <Link href="/warranty" className="efs-link" style={linkStyle}>
                    {PRODUCT_WARRANTY[product.slug].short} →
                  </Link>
                </p>
              ) : (
                SHOW_TODOS && (
                  <p style={{ marginTop: 16 }}>
                    <TodoNote>{`${product.name} warranty: none confirmed yet (owner, 2026-12-02)`}</TodoNote>
                  </p>
                )
              )}
              {(product.installGuide || SHOW_TODOS) && (
                <p style={{ fontFamily: "var(--font-dm-sans)", fontSize: 15, color: "var(--text-secondary)", marginTop: 20 }}>
                  Installation guide:{" "}
                  {product.installGuide ? (
                    <a href={product.installGuide} download className="efs-link" style={{ fontWeight: 600, color: "var(--accent-text)" }}>
                      Download PDF
                    </a>
                  ) : (
                    <TodoNote>install guide PDF</TodoNote>
                  )}
                </p>
              )}
            </div>
          </section>
        )}

        {product.slug === "container-pools" && (SHOW_TODOS || POOL_SECTIONS.some((s) => isVisible(s.body))) && (
          <section className="efs-section" style={{ background: "var(--background)" }}>
            <div style={{ maxWidth: 820, margin: "0 auto", display: "grid", gap: 28 }}>
              {POOL_SECTIONS.filter((s) => isVisible(s.body)).map((s) => (
                <div key={s.title}>
                  <h2 className="efs-h2" style={{ fontSize: "clamp(26px, 3.5vw, 34px)", marginBottom: 8 }}>
                    {s.title}
                  </h2>
                  <p style={{ fontFamily: "var(--font-dm-sans)", fontSize: 16, lineHeight: 1.7, color: "var(--text-secondary)" }}>
                    <FactText value={s.body} />
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <FAQ eyebrow="Questions" title={`${product.name} FAQ`} items={productFaqs(product)} />

        {/* Owner decision: benches stay off the nav; the WPC pages point to them instead of a /products index. */}
        {((product.line === "wpc" && product.slug !== "benches") || isPageReady("/why-our-wpc")) && (
          <p style={{ textAlign: "center", padding: "0 20px 40px", fontFamily: "var(--font-dm-sans)", fontSize: 15, color: "var(--text-secondary)" }}>
            {product.line === "wpc" && product.slug !== "benches" && (
              <>
                Also available:{" "}
                <Link href="/products/benches" className="efs-link" style={linkStyle}>
                  WPC benches
                </Link>
              </>
            )}
            {/* Brief §7: /why-our-wpc is linked from every product page once it has content. */}
            {isPageReady("/why-our-wpc") && (
              <>
                {product.line === "wpc" && product.slug !== "benches" && " · "}
                <Link href="/why-our-wpc" className="efs-link" style={linkStyle}>
                  How our WPC compares with other materials
                </Link>
              </>
            )}
          </p>
        )}

        <ProductFunnelCTA productName={product.name} quoteType={QUOTE_TYPE[product.slug]} />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </SiteShell>
  );
}
