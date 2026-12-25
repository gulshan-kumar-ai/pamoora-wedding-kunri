import { useState } from 'react';
import { motion } from 'framer-motion';
import Tilt3D from '../ui/Tilt3D';
import { FiligreeCorners } from './AlbumOrnaments';
import { TWINS_PORTRAIT } from '../../photos';

/**
 * The twins' photograph, the album's frontispiece: the supplied picture, whole and uncropped, on an
 * ivory mat in an antique-gold frame with a row of pearls and filigree corners, and a small engraved
 * plate beneath. It settles into place as it comes into view, then one slow gleam crosses the gold;
 * under a mouse it leans a few degrees towards the pointer.
 */
export default function TwinsPhoto({ alt, label }) {
  const [lit, setLit] = useState(false);
  return (
    <motion.figure
      className="relative mx-auto mb-4 w-[min(81vw,340px)] sm:mb-6 sm:w-[26rem] lg:w-[27.5rem]"
      initial={{ y: 24, rotateX: 8, scale: 0.97 }}
      whileInView={{ y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      onViewportEnter={() => setLit(true)}
      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1200, transformOrigin: '50% 100%' }}
    >
      <Tilt3D maxTilt={4} hoverOnly>
        <div className={`twins-frame${lit ? ' is-lit' : ''}`}>
          <span className="twins-sheen" aria-hidden="true" />
          <span className="twins-pearls" aria-hidden="true" />
          <div className="twins-mat">
            <picture className="block">
              <source
                srcSet="photos/twins-grooms-640.webp 640w, photos/twins-grooms-960.webp 960w, photos/twins-grooms.webp 1254w"
                sizes="(min-width: 1024px) 440px, (min-width: 640px) 416px, min(81vw, 340px)"
                type="image/webp"
              />
              <img
                src={TWINS_PORTRAIT.fallback}
                alt={alt}
                width={1254}
                height={1254}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
            </picture>
          </div>
        </div>
        <div className="pointer-events-none absolute -inset-1.5 sm:-inset-3" aria-hidden="true">
          <FiligreeCorners className="h-8 w-8 sm:h-12 sm:w-12" />
        </div>
      </Tilt3D>
      {label && (
        <figcaption className="album-label absolute bottom-0 left-1/2 z-10 -translate-x-1/2 translate-y-1/2 whitespace-nowrap rounded-sm border border-[#B89552] bg-[#FBF6EA] px-3.5 py-[3px] font-caps text-[clamp(11px,3vw,12.5px)] font-semibold uppercase tracking-[0.2em] text-[#6B3A18] shadow-[0_2px_6px_rgba(60,20,10,0.14)] rtl:font-display rtl:text-[13.5px] rtl:tracking-normal sm:px-5 sm:py-1 sm:text-[12.5px] sm:tracking-[0.24em]">
          {label}
        </figcaption>
      )}
    </motion.figure>
  );
}
