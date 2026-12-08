import React from 'react';
import { SILHOUETTE_ASSETS, type SilhouetteKey } from '@/data/sneakerImages';
import { getCachedCutout, renderStudioSneakerCutout, type ColorGradeProfile } from '@/utils/sneakerStudio';

interface SneakerImageProps {
  silhouette: SilhouetteKey;
  gradeKey: string;
  grade?: ColorGradeProfile;
  sourceOverride?: string;
  alt: string;
  className?: string;
  mirror?: boolean;
  loading?: 'eager' | 'lazy';
}

export const SneakerImage: React.FC<SneakerImageProps> = ({
  silhouette,
  gradeKey,
  grade,
  sourceOverride,
  alt,
  className = '',
  mirror = false,
  loading = 'lazy',
}) => {
  const asset = SILHOUETTE_ASSETS[silhouette];
  const baseSrc = sourceOverride ?? asset.src;
  const cached = getCachedCutout(silhouette, gradeKey, sourceOverride);
  const [resolvedSrc, setResolvedSrc] = React.useState<string>(cached ?? baseSrc);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    const hit = getCachedCutout(silhouette, gradeKey, sourceOverride);
    if (hit) {
      setResolvedSrc(hit);
      return;
    }
    setResolvedSrc(baseSrc);
    renderStudioSneakerCutout(silhouette, gradeKey, grade, sourceOverride).then((url) => {
      if (active && url) {
        setResolvedSrc(url);
      }
    });
    return () => {
      active = false;
    };
  }, [silhouette, gradeKey, grade, sourceOverride, baseSrc]);

  const finalSrc = failed ? asset.defaultFallback : resolvedSrc;

  return (
    <img
      src={finalSrc}
      alt={alt}
      loading={loading}
      draggable={false}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={`object-contain select-none ${mirror ? '-scale-x-100' : ''} ${className}`}
    />
  );
};
