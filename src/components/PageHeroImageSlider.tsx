import React, { useState, useEffect } from 'react';

interface PageHeroImageSliderProps {
  id?: string;
  imageA?: string;
  imageB?: string;
  altTextA?: string;
  altTextB?: string;
  className?: string;
  containerClassName?: string;
  imageAClassName?: string;
  imageBClassName?: string;
  imageBWrapperClassName?: string;
  intervalMs?: number;
}

export const PageHeroImageSlider: React.FC<PageHeroImageSliderProps> = ({
  id,
  imageA,
  imageB,
  altTextA = 'Polymed SACCO',
  altTextB = 'Polymed SACCO',
  className = 'block w-auto h-auto max-h-[300px] sm:max-h-[360px] lg:max-h-[400px] max-w-full object-contain rounded-lg sm:rounded-xl select-none',
  containerClassName,
  imageAClassName,
  imageBClassName,
  imageBWrapperClassName,
  intervalMs = 4500,
}) => {
  // Image A must appear first, do not show image B before image A
  const [currentSlide, setCurrentSlide] = useState<0 | 1>(0);
  const [isImageBReady, setIsImageBReady] = useState<boolean>(false);

  const hasBothImages = Boolean(imageA && imageB);
  const hasImageA = Boolean(imageA);

  // Preload Image A and Image B immediately when the page loads
  useEffect(() => {
    setCurrentSlide(0);
    setIsImageBReady(false);

    if (!imageA) return;

    // Preload Image A immediately
    const imgA = new Image();
    imgA.src = imageA;

    // Preload Image B in the background so the transition has no delay
    if (imageB) {
      const imgB = new Image();
      imgB.src = imageB;
      if (imgB.complete) {
        setIsImageBReady(true);
      } else {
        imgB.onload = () => setIsImageBReady(true);
        imgB.onerror = () => setIsImageBReady(true); // Fallback so slider continues if network hiccup
      }
    }
  }, [imageA, imageB]);

  // Slideshow transition:
  // - Keep Image A visible until Image B is ready
  // - Do not wait for slideshow timer before showing Image A (Image A is displayed instantly)
  // - Then transition smoothly to B and continue A -> B -> A continuously
  useEffect(() => {
    if (!hasBothImages || !isImageBReady) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === 0 ? 1 : 0));
    }, intervalMs);

    return () => clearInterval(interval);
  }, [hasBothImages, intervalMs, isImageBReady]);

  // If no image is provided yet, render the empty placeholder in the exact dimensions and styling
  if (!hasImageA) {
    return (
      <div
        id={id}
        className="w-full aspect-[4/3] sm:aspect-[16/11] min-w-[280px] sm:min-w-[460px] lg:min-w-[520px] max-h-[360px] sm:max-h-[420px] rounded-lg sm:rounded-xl bg-slate-50/70 border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 select-none p-6 text-center"
      >
        {/* Empty container ready for slideshow images */}
      </div>
    );
  }

  const useFixedContainer = Boolean(containerClassName);

  return (
    <div
      className={
        containerClassName ||
        'relative inline-grid grid-cols-1 grid-rows-1 items-center justify-center overflow-hidden rounded-lg sm:rounded-xl'
      }
    >
      {/* Image A: Displayed immediately, overlaps with Image B during crossfade */}
      <img
        id={currentSlide === 0 ? id : undefined}
        src={imageA}
        alt={altTextA}
        className={`${imageAClassName || className} ${
          useFixedContainer ? 'absolute inset-0 w-full h-full' : 'col-start-1 row-start-1'
        } transition-opacity duration-1000 ease-in-out`}
        style={{
          opacity: currentSlide === 0 ? 1 : 0,
          pointerEvents: currentSlide === 0 ? 'auto' : 'none',
          zIndex: currentSlide === 0 ? 2 : 1,
        }}
        loading="eager"
        decoding="async"
        referrerPolicy="no-referrer"
      />

      {/* Image B: Preloaded in background, overlaps Image A directly with smooth crossfade */}
      {imageB && (
        useFixedContainer && imageBWrapperClassName ? (
          <div
            className={`absolute inset-0 w-full h-full ${imageBWrapperClassName} transition-opacity duration-1000 ease-in-out`}
            style={{
              opacity: currentSlide === 1 ? 1 : 0,
              pointerEvents: currentSlide === 1 ? 'auto' : 'none',
              zIndex: currentSlide === 1 ? 2 : 1,
            }}
          >
            <img
              id={currentSlide === 1 ? id : undefined}
              src={imageB}
              alt={altTextB}
              className={imageBClassName || className}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => setIsImageBReady(true)}
            />
          </div>
        ) : (
          <img
            id={currentSlide === 1 ? id : undefined}
            src={imageB}
            alt={altTextB}
            className={`${imageBClassName || className} ${
              useFixedContainer ? 'absolute inset-0 w-full h-full' : 'col-start-1 row-start-1'
            } transition-opacity duration-1000 ease-in-out`}
            style={{
              opacity: currentSlide === 1 ? 1 : 0,
              pointerEvents: currentSlide === 1 ? 'auto' : 'none',
              zIndex: currentSlide === 1 ? 2 : 1,
            }}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setIsImageBReady(true)}
          />
        )
      )}
    </div>
  );
};
