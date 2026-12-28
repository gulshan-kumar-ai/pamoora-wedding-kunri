import { useMemo } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import ScrollBanner from '../ui/ScrollBanner';
import GaneshaEmblem from '../ui/GaneshaEmblem';
import Ornament from '../ui/Ornament';
import { weddingDays } from '../../config/weddingDays';
import { artwork } from '../../config/artwork';
import { brideFull, groomFull, groomFormalScroll } from '../ui/names';
import { useLanguage } from '../../i18n';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const reveal = {
  hidden: { opacity: 1, y: 0 },
  show: { opacity: 1, y: 0 },
};

/* ── Typography helpers ──────────────────────────────────────────── */

function Lineage({ template, names, dir }) {
  const [before, after = ''] = template.split('{name}');
  return (
    // The father's name has a line of its own: on one line the longest ran into the scroll's frame
    <p dir={dir} className="font-display text-[clamp(11.5px,3.2vw,14px)] leading-[1.25] text-[#FBF3E4]/90">
      {before.trim() && <span className="block">{before.trim()}</span>}
      <bdi className="block whitespace-nowrap font-semibold text-[#F6D68A]">{names}</bdi>
      {after.trim() && <span className="block">{after.trim()}</span>}
    </p>
  );
}

const WedsDivider = ({ label, dir }) => (
  <div dir={dir} className="my-1 flex w-full max-w-[116px] items-center gap-1.5 sm:my-1.5 sm:max-w-[144px]" aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/45" />
    <span className="font-caps text-[clamp(11px,2.6vw,12px)] font-bold uppercase tracking-[0.16em] text-[#F4D078] rtl:font-display rtl:text-[clamp(12px,3vw,13.5px)] rtl:tracking-normal">
      {label}
    </span>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/45" />
  </div>
);

const honorificOf = (prefix, title) => [prefix, title].filter(Boolean).join(' ');

function groomParts(couple) {
  const primary = groomFull(couple);
  const formal = groomFormalScroll(couple);
  if (!formal || formal === primary) return { primary, alias: '' };
  const alias = formal.startsWith(primary) ? formal.slice(primary.length).trim() : '';
  return { primary, alias };
}

/**
 * Shared 9-row two-column CSS Grid so both couples share identical horizontal baselines:
 *   1: Groom title       2: Groom name       3: Alias (or reserved track)
 *   4: Weds              5: Bride title      6: Bride name
 *   7: Daughter of       8: Wedding date     9: Wedding city
 */
function Couples({ couples, days, t, dir }) {
  const [a, b] = couples;
  const cols = [
    { couple: a, day: days[0] ?? {}, colClass: 'col-start-1' },
    { couple: b, day: days[1] ?? {}, colClass: 'col-start-3' },
  ];
  const hasAnyAlias = cols.some(({ couple }) => !!groomParts(couple).alias);

  return (
    <motion.div variants={reveal} className="w-full">
      <div dir="ltr" className="grid grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] grid-rows-[repeat(9,auto)] gap-x-2 sm:gap-x-5">
        {/* Delicate single vertical golden divider spanning all 9 shared rows */}
        <div
          aria-hidden="true"
          className="col-start-2 row-span-9 row-start-1 my-1 w-px self-stretch bg-gradient-to-b from-transparent via-gold/55 to-transparent"
        />

        {cols.map(({ couple, day, colClass }, idx) => {
          const { primary: groomPrimary, alias: groomAlias } = groomParts(couple);
          const groomHonorific = honorificOf(couple.groomPrefix, couple.groomTitle);
          const brideHonorific = honorificOf(couple.bridePrefix, couple.brideTitle);
          const brideName = brideFull(couple);

          return (
            <div key={idx} className="contents">
              {/* Row 1 · Groom Professional Title */}
              <div dir="ltr" className={`${colClass} row-start-1 flex items-end justify-center`}>
                <span className="font-caps text-[clamp(11px,2.8vw,13px)] font-bold uppercase tracking-[0.12em] text-[#F4CA7B] sm:tracking-[0.16em]">
                  {groomHonorific || '\u00A0'}
                </span>
              </div>

              {/* Row 2 · Groom Name */}
              <div dir="ltr" className={`${colClass} row-start-2 flex min-w-0 items-baseline justify-center`}>
                <span className="inv-name whitespace-nowrap font-script text-[clamp(17.5px,5.2vw,29px)] leading-[1.12]">
                  {groomPrimary}
                </span>
              </div>

              {/* Row 3 · Additional Name / Alias (reserved across both columns so vertical rhythm matches) */}
              <div dir="ltr" className={`${colClass} row-start-3 -mt-0.5 flex items-start justify-center`}>
                {groomAlias ? (
                  <span className="font-display text-[clamp(13px,3.4vw,15.5px)] italic leading-tight text-[#F6D68A]/95">
                    {groomAlias}
                  </span>
                ) : hasAnyAlias ? (
                  <span aria-hidden="true" className="invisible select-none font-display text-[clamp(13px,3.4vw,15.5px)] leading-tight">
                    &nbsp;
                  </span>
                ) : null}
              </div>

              {/* Row 4 · Weds */}
              <div className={`${colClass} row-start-4 flex items-center justify-center`}>
                <WedsDivider label={t('weds')} dir={dir} />
              </div>

              {/* Row 5 · Bride Professional Title */}
              <div dir="ltr" className={`${colClass} row-start-5 flex items-end justify-center`}>
                <span className="font-caps text-[clamp(11px,2.8vw,13px)] font-bold uppercase tracking-[0.12em] text-[#F4CA7B] sm:tracking-[0.16em]">
                  {brideHonorific || '\u00A0'}
                </span>
              </div>

              {/* Row 6 · Bride Name */}
              <div dir="ltr" className={`${colClass} row-start-6 flex min-w-0 items-baseline justify-center`}>
                <span className="inv-name whitespace-nowrap font-script text-[clamp(17.5px,5.2vw,29px)] leading-[1.12]">
                  {brideName}
                </span>
              </div>

              {/* Row 7 · Family Relationship (Daughter of ...) */}
              <div className={`${colClass} row-start-7 mt-0.5 flex items-start justify-center text-center`}>
                {couple.brideParents ? <Lineage template={t('daughterOf')} names={couple.brideParents} dir={dir} /> : <span />}
              </div>

              {/* Row 8 · Wedding Date */}
              {day.day && <div dir={dir} className={`${colClass} row-start-8 mt-1.5 flex items-end justify-center text-center sm:mt-2`}>
                <span className="font-display text-[clamp(13px,3.4vw,14.5px)] font-semibold leading-snug text-[#FCE5A2]">
                  {day.day || ''}
                </span>
              </div>}

              {/* Row 9 · Wedding City */}
              <div dir={dir} className={`${colClass} row-start-9 flex items-start justify-center text-center`}>
                <span className="font-display text-[clamp(12.5px,3.2vw,14px)] leading-snug text-[#FBF3E4]/90">
                  {day.town || ''}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

/** Formal invitation card styled as a hanging royal-red scroll; `open` (0 → 1) unrolls it. */
export default function InvitationCard({ wedding, open }) {
  const { family, invitation, couples } = wedding;
  const { t, language, dir } = useLanguage();
  const reduce = useReducedMotion();
  const isCoarse = useMediaQuery('(pointer: coarse)');
  const days = useMemo(() => weddingDays(wedding, language), [wedding, language]);

  /* 3-D tilt on cursor (desktop) + subtle scroll-linked entrance pitch */
  const scrollPitch = useTransform(open, (v) => (reduce ? 0 : 5 * (1 - v)));
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const pointerRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4.5, -4.5]), { stiffness: 180, damping: 26 });
  const rotateX = useTransform([pointerRotateX, scrollPitch], ([px, sx]) => px + sx);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5, 5]), { stiffness: 180, damping: 26 });
  const sheenX = useSpring(useTransform(mouseX, [-0.5, 0.5], [20, 80]), { stiffness: 160, damping: 26 });
  const sheenY = useSpring(useTransform(mouseY, [-0.5, 0.5], [18, 72]), { stiffness: 160, damping: 26 });
  const sheenBg = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,235,170,0.12) 0%, rgba(255,235,170,0) 60%)`;

  const handlePointerMove = (e) => {
    if (reduce || isCoarse) return;
    const r = e.currentTarget.getBoundingClientRect();
    mouseX.set(Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5)));
    mouseY.set(Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5)));
  };
  const handlePointerLeave = () => { mouseX.set(0); mouseY.set(0); };

  const signOffPrefix = invitation.complimentsPrefix;
  const signOffFamily = invitation.complimentsFamily;

  return (
    <div
      className="inv-card mx-auto w-full max-w-[min(520px,calc(100vw-24px))] lg:max-w-[min(620px,calc(100vw-24px))] xl:max-w-[min(680px,calc(100vw-24px))] short:max-w-[min(820px,calc(100vw-24px))]"
      style={{ perspective: '1200px' }}
    >
      <motion.div
        style={{
          rotateX,
          rotateY: reduce || isCoarse ? 0 : rotateY,
          transformStyle: reduce || isCoarse ? undefined : 'preserve-3d',
          touchAction: 'pan-y',
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
      >
        <ScrollBanner
          open={open}
          sheenStyle={reduce || isCoarse ? undefined : { background: sheenBg }}
          contentClassName="px-4 pb-8 pt-6 min-[380px]:px-5 sm:px-9 sm:pb-10 sm:pt-8 short:px-7 short:pb-5 short:pt-4 [@media(max-height:680px)]:pb-7 [@media(max-height:680px)]:pt-5"
        >
          {/* Subtle Om watermark on deep royal burgundy */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden="true">
            <span
              className="select-none font-script leading-none text-gold opacity-[0.06]"
              style={{ fontSize: 'min(8.5rem, 36vw)' }}
            >
              ॐ
            </span>
          </div>

          <article className="inv-grid relative text-center" aria-label={t('invitationAria')}>
            <h2 className="sr-only">{t('formalInvitation')}</h2>

            {/* Header · Invocation, Parents & Cordial Invitation */}
            <motion.header variants={reveal} className="inv-head flex flex-col items-center">
              <GaneshaEmblem
                image={artwork.ganesha}
                label={t('ganesha')}
                className="h-[44px] w-[44px] drop-shadow-[0_0_12px_rgba(255,214,120,0.3)] sm:h-[52px] sm:w-[52px] short:h-[38px] short:w-[38px]"
              />
              <p
                dir="ltr"
                className="inv-gilt mt-1 font-caps text-[clamp(11px,2.8vw,12.5px)] font-bold tracking-[0.12em] sm:tracking-[0.2em]"
              >
                {invitation.mantra}
              </p>
              {family.blessings && (
                <p className="mt-1.5 max-w-[30ch] font-display text-[clamp(13px,3.2vw,14.5px)] italic leading-snug text-[#FBF3E4]/90">
                  {family.blessings}
                </p>
              )}
              <p
                dir="ltr"
                className="mt-1.5 font-display text-[clamp(17px,4.5vw,22px)] font-semibold leading-tight text-[#FCE5A2] [text-shadow:0_1px_6px_rgba(0,0,0,0.35)]"
              >
                {family.hosts}
              </p>
              <p className="mt-1.5 max-w-[min(100%,52ch)] text-balance font-display text-[clamp(11.8px,3.05vw,15.5px)] leading-[1.38] text-[#FBF3E4]">
                {invitation.request}
              </p>
            </motion.header>

            <div className="inv-orn-1 flex justify-center py-1.5 sm:py-3 [@media(max-height:680px)]:py-1" aria-hidden="true">
              <Ornament className="h-[10px] w-[144px] sm:h-[12px] sm:w-[180px]" />
            </div>

            {/* Equal-Width 9-Row Couple Columns */}
            <div className="inv-couples w-full">
              <Couples couples={couples} days={days} t={t} dir={dir} />
            </div>

            <div className="inv-orn-2 flex justify-center py-1.5 sm:py-3 [@media(max-height:680px)]:py-1" aria-hidden="true">
              <Ornament className="h-[10px] w-[144px] sm:h-[12px] sm:w-[180px]" />
            </div>

            {/* Celebrations Begin, Closing Blessing, Personal Quote & Signature */}
            <motion.div variants={reveal} className="inv-close flex flex-col items-center">
              {invitation.occasion ? (
                <div className="flex flex-col items-center">
                  <p className="font-display text-[clamp(22px,6.4vw,32px)] font-semibold leading-[1.15] text-[#FCE5A2] rtl:leading-[1.6]">{invitation.occasion.title}</p>
                  <p className="mt-1 font-display text-[clamp(14.5px,3.9vw,18px)] font-semibold leading-snug text-[#FBF3E4]">{invitation.occasion.day}</p>
                  <p className="font-display text-[clamp(14px,3.7vw,17px)] leading-snug text-[#FBF3E4]">{invitation.occasion.place}</p>
                </div>
              ) : <div className="flex flex-col items-center">
                <p className="font-caps text-[clamp(11px,2.9vw,12px)] font-bold uppercase tracking-[0.14em] text-[#E8C66F] rtl:font-display rtl:text-[clamp(12px,3vw,13.5px)] rtl:tracking-normal">
                  {t('heroBeginHeading')}
                </p>
                <p className="mt-0.5 font-display text-[clamp(13px,3.4vw,14.5px)] font-semibold text-[#FBF3E4]/95">
                  {t('heroBeginDetail')}
                </p>
              </div>}

              <p className="mt-2 max-w-[34ch] font-display text-[clamp(13.5px,3.5vw,15px)] italic leading-snug text-[#FBF3E4] sm:mt-2.5">
                {invitation.closing}
              </p>

              {invitation.quote && (
                <blockquote className="mt-2 max-w-[34ch] px-1 sm:mt-2.5">
                  <p className="font-display text-[clamp(13px,3.3vw,14.5px)] italic leading-relaxed text-[#FBF3E4]/95 [text-wrap:balance]">
                    “{invitation.quote}”
                  </p>
                  {invitation.quoteBy && (
                    <cite dir="ltr" className="mt-1 block font-caps text-[clamp(11px,2.9vw,12px)] font-bold not-italic tracking-[0.12em] text-[#F4CA7B] sm:tracking-[0.16em]">
                      — {invitation.quoteBy}
                    </cite>
                  )}
                </blockquote>
              )}

              {(signOffPrefix || signOffFamily || invitation.compliments) && (
                <div className="mt-2.5 flex flex-col items-center px-1 sm:mt-3">
                  {signOffPrefix ? (
                    <>
                      <p className="font-display text-[clamp(12px,3.1vw,13.5px)] italic leading-snug text-[#FBF3E4]/90">
                        {signOffPrefix}
                      </p>
                      <p className="mt-0.5 font-display text-[clamp(12.5px,3.4vw,14.5px)] font-semibold tracking-[0.04em] text-[#FCE5A2] rtl:tracking-normal">
                        {signOffFamily}
                      </p>
                    </>
                  ) : (
                    <p className="font-display text-[clamp(12px,3.2vw,14px)] font-semibold text-[#FCE5A2]">
                      {invitation.compliments}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          </article>
        </ScrollBanner>
      </motion.div>
    </div>
  );
}
