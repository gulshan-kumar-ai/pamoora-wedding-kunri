/** Parchment body between two gilded scroll rollers. */
function Roller() {
  return (
    <div className="relative z-10 mx-[-10px] h-6 sm:mx-[-18px] sm:h-7" aria-hidden="true">
      <div className="absolute inset-x-3 inset-y-0 rounded-full bg-[linear-gradient(to_bottom,#F6E6A6_0%,#D4AF37_35%,#9C7A1E_75%,#6E5010_100%)] shadow-[0_5px_12px_rgba(80,30,10,0.26)]" />
      <div className="absolute inset-x-3 top-[8px] h-[2.5px] bg-crimson/70 sm:top-[9px] sm:h-[3px]" />
      <div className="absolute inset-x-3 bottom-[7px] h-px bg-[#F6E6A6]/70 sm:bottom-[8px]" />
      {['left-0', 'right-0'].map((side) => (
        <span
          key={side}
          className={`absolute ${side} top-1/2 h-8 w-5 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#F6E6A6,#B8922E_55%,#6E5010)] shadow-md sm:h-10 sm:w-6`}
        />
      ))}
    </div>
  );
}

export default function RoyalScroll({ children, className = '' }) {
  return (
    <div className={`mx-auto w-full max-w-2xl ${className}`}>
      <Roller />
      <div className="relative -my-2.5 border-x border-gold/70 bg-[linear-gradient(to_right,#EEDDBC_0%,#FBF3E2_7%,#FFFCF5_50%,#FBF3E2_93%,#EEDDBC_100%)] px-4 pb-6 pt-6 shadow-[0_22px_44px_rgba(80,30,10,0.14)] sm:-my-3 sm:px-10 sm:pb-9 sm:pt-10">
        <div className="pointer-events-none absolute inset-x-2.5 inset-y-4 border border-gold/45 sm:inset-x-6 sm:inset-y-6" aria-hidden="true" />
        <div className="relative">{children}</div>
      </div>
      <Roller />
    </div>
  );
}
