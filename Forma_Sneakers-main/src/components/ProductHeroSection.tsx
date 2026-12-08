import React from 'react';
import SneakerProductHero, { type SneakerVariant, type SneakerView } from '@/components/SneakerProductHero';
import { SILHOUETTE_ASSETS } from '@/data/sneakerImages';
import { getCachedCutout, renderStudioSneakerCutout } from '@/utils/sneakerStudio';
import { useStore } from '@/context/StoreContext';
import type { SneakerProduct } from '@/types/store';

interface ProductHeroSectionProps {
  product: SneakerProduct;
  height?: number | string;
}

function buildGalleryForSource(sideSrc: string, front34Src?: string): SneakerView[] {
  if (front34Src) {
    return [
      { src: sideSrc, label: 'Side' },
      { src: front34Src, label: 'Front three-quarter' },
      { src: sideSrc, label: 'Inside', mirror: true },
      { src: sideSrc, label: 'Heel', focus: [0.86, 0.42], zoom: 1.7 },
      { src: sideSrc, label: 'Laces', focus: [0.47, 0.34], zoom: 1.7 },
    ];
  }
  return [
    { src: sideSrc, label: 'Side profile' },
    { src: sideSrc, label: 'Medial view', mirror: true },
    { src: sideSrc, label: 'Heel counter', focus: [0.84, 0.44], zoom: 1.75 },
    { src: sideSrc, label: 'Toe box', focus: [0.18, 0.62], zoom: 1.8 },
    { src: sideSrc, label: 'Lacing & Tongue', focus: [0.48, 0.34], zoom: 1.75 },
    { src: sideSrc, label: 'Midsole & Tread', focus: [0.48, 0.76], zoom: 1.7 },
  ];
}

export const ProductHeroSection: React.FC<ProductHeroSectionProps> = ({ product, height = '86svh' }) => {
  const { addToCart, isWishlisted, toggleWishlist, setCartDrawerOpen } = useStore();
  const [resolvedSrcs, setResolvedSrcs] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    let active = true;
    const initial: Record<string, string> = {};
    product.variants.forEach((v) => {
      const hit = getCachedCutout(v.silhouette, v.gradeKey);
      if (hit) initial[v.id] = hit;
    });
    setResolvedSrcs(initial);

    Promise.all(
      product.variants.map(async (v) => {
        const url = await renderStudioSneakerCutout(v.silhouette, v.gradeKey, v.grade);
        return [v.id, url] as const;
      }),
    ).then((entries) => {
      if (!active) return;
      setResolvedSrcs(Object.fromEntries(entries));
    });

    return () => {
      active = false;
    };
  }, [product]);

  const variants: SneakerVariant[] = React.useMemo(
    () =>
      product.variants.map((v) => {
        const asset = SILHOUETTE_ASSETS[v.silhouette];
        const src = resolvedSrcs[v.id] ?? asset.src;
        return {
          name: v.name,
          swatch: v.swatch,
          tint: v.tint,
          src,
          gallery: buildGalleryForSource(src, asset.altViewSrc),
          soldOut: v.soldOutSizes,
          stock: v.stockBySize,
        };
      }),
    [product.variants, resolvedSrcs],
  );

  return (
    <SneakerProductHero
      key={product.id}
      variants={variants}
      defaultVariant={0}
      eyebrow={product.eyebrow}
      title={product.name}
      description={product.description}
      sizes={product.sizes}
      price={product.price}
      rating={product.rating}
      reviews={product.reviews}
      currency="₹"
      lowStock={3}
      toast="Added to FORMA Bag"
      isLiked={isWishlisted(product.id)}
      height={height}
      onAddToCart={({ variant, size, price }) => {
        addToCart({
          productId: product.id,
          variantName: variant.name,
          size,
          quantity: 1,
          unitPrice: price,
        });
        window.setTimeout(() => setCartDrawerOpen(true), 650);
      }}
      onLikeChange={(liked) => {
        toggleWishlist(product.id, product.variants[0]?.name ?? 'Default', liked);
      }}
    />
  );
};
