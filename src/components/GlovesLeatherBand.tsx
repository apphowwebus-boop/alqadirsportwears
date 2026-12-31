import { ArrowRight, ChevronDown } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ApparelProduct,
  MAIN_CATEGORIES,
  getProductById,
  getProductsForMainCategory,
} from '../data/catalog';
import { formatUnitPrice } from '../utils/pricingEngine';

interface GlovesLeatherBandProps {
  onOpenCategory: (mainCategoryId: string, subCategoryId?: string) => void;
  onOpenProduct: (product: ApparelProduct) => void;
}

interface StageTheme {
  id: string;
  featuredProductId: string;
  eyebrow: string;
  tagline: string;
  bgClass: string;
  textClass: string;
  mutedClass: string;
  accentHex: string;
  accentBgClass: string;
  accentTextClass: string;
  boxBorderClass: string;
  ghostColor: string;
  cardBgClass: string;
  isDark: boolean;
  flipped: boolean; // alternates left/right hero composition on each scroll!
  boxShapeClass: string; // changes white box silhouette per scroll step!
}

const STAGES: StageTheme[] = [
  {
    id: 'sports-gloves',
    featuredProductId: 'sg-goalkeeper-ivory-gold',
    eyebrow: 'Division 01 · Pro Field Grip',
    tagline: 'Match-grade goalkeeper, cycling, fitness, batting & tour golf gloves.',
    bgClass: 'bg-[#0b1120]',
    textClass: 'text-white',
    mutedClass: 'text-slate-300',
    accentHex: '#f5c542',
    accentBgClass: 'bg-[#f5c542] text-[#0b1120] hover:bg-white',
    accentTextClass: 'text-[#f5c542]',
    boxBorderClass: 'border-[#f5c542]/45',
    ghostColor: 'rgba(245,197,66,0.08)',
    cardBgClass: 'bg-white/10 border-white/15 hover:border-[#f5c542]',
    isDark: true,
    flipped: false,
    boxShapeClass: 'rounded-[2rem] shadow-[0_28px_70px_rgba(245,197,66,0.18)]',
  },
  {
    id: 'safety-gears',
    featuredProductId: 'sf-work-rigger-grey',
    eyebrow: 'Division 02 · Industrial Protection',
    tagline: 'Heavy-duty rigger gloves, welding gauntlets, hi-vis vests & aprons.',
    bgClass: 'bg-[#17181b]',
    textClass: 'text-white',
    mutedClass: 'text-zinc-300',
    accentHex: '#f59e0b',
    accentBgClass: 'bg-[#f59e0b] text-[#17181b] hover:bg-white',
    accentTextClass: 'text-[#f59e0b]',
    boxBorderClass: 'border-[#f59e0b]/55',
    ghostColor: 'rgba(245,158,11,0.09)',
    cardBgClass: 'bg-white/10 border-white/15 hover:border-[#f59e0b]',
    isDark: true,
    flipped: true,
    boxShapeClass: 'rounded-xl rotate-[-1deg] shadow-[0_28px_70px_rgba(245,158,11,0.18)]',
  },
  {
    id: 'leather-goods',
    featuredProductId: 'lg-belt-bridle-brown',
    eyebrow: 'Division 03 · Full-Grain Craft',
    tagline: 'Bridle leather belts, RFID card holders, travel wallets & coaster sets.',
    bgClass: 'bg-[#f5efe6]',
    textClass: 'text-[#1c140e]',
    mutedClass: 'text-[#5b4636]',
    accentHex: '#92400e',
    accentBgClass: 'bg-[#1c140e] text-[#f5efe6] hover:bg-[#92400e]',
    accentTextClass: 'text-[#92400e]',
    boxBorderClass: 'border-[#92400e]/30',
    ghostColor: 'rgba(146,64,14,0.08)',
    cardBgClass: 'bg-white/80 border-[#92400e]/20 hover:border-[#92400e]',
    isDark: false,
    flipped: false,
    boxShapeClass: 'rounded-[2.5rem_0.75rem_2.5rem_0.75rem] shadow-[0_28px_60px_rgba(92,60,30,0.16)]',
  },
  {
    id: 'boxing-mma-gloves',
    featuredProductId: 'bx-boxing-crimson-white',
    eyebrow: 'Division 04 · Combat & Ring',
    tagline: 'Pro sparring & bag boxing gloves plus open-palm grappling MMA gloves.',
    bgClass: 'bg-[#0f090b]',
    textClass: 'text-white',
    mutedClass: 'text-zinc-300',
    accentHex: '#e11d24',
    accentBgClass: 'bg-[#e11d24] text-white hover:bg-white hover:text-[#0f090b]',
    accentTextClass: 'text-[#e11d24]',
    boxBorderClass: 'border-[#e11d24]/60',
    ghostColor: 'rgba(225,29,36,0.12)',
    cardBgClass: 'bg-white/10 border-white/15 hover:border-[#e11d24]',
    isDark: true,
    flipped: true,
    boxShapeClass: 'rounded-2xl shadow-[0_30px_80px_rgba(225,29,36,0.28)]',
  },
  {
    id: 'leather-fashion-gloves',
    featuredProductId: 'lf-driving-tan-perforated',
    eyebrow: 'Division 05 · Tailored Heritage',
    tagline: 'Silk-lined sheepskin dress gloves & perforated vintage driving gloves.',
    bgClass: 'bg-[#faf8f4]',
    textClass: 'text-[#0f1012]',
    mutedClass: 'text-zinc-600',
    accentHex: '#d4a017',
    accentBgClass: 'bg-[#0f1012] text-white hover:bg-[#d4a017] hover:text-[#0f1012]',
    accentTextClass: 'text-[#a67608]',
    boxBorderClass: 'border-[#d4a017]/50',
    ghostColor: 'rgba(15,16,18,0.06)',
    cardBgClass: 'bg-white border-zinc-200 hover:border-[#d4a017]',
    isDark: false,
    flipped: false,
    boxShapeClass: 'rounded-[2rem] shadow-[0_24px_56px_rgba(15,16,18,0.12)]',
  },
];

export function GlovesLeatherBand({
  onOpenCategory,
  onOpenProduct,
}: GlovesLeatherBandProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const [smoothProgress, setSmoothProgress] = useState(0);

  const stageData = useMemo(() => {
    return STAGES.map((theme) => {
      const category = MAIN_CATEGORIES.find((c) => c.id === theme.id);
      const products = getProductsForMainCategory(theme.id);
      const featured =
        getProductById(theme.featuredProductId) ?? products[0] ?? null;
      const gallery = products.filter((p) => p.id !== featured?.id).slice(0, 5);
      return { theme, category, products, featured, gallery };
    }).filter((entry) => Boolean(entry.category && entry.featured));
  }, []);

  const totalSteps = stageData.length;
  const maxStep = Math.max(0, totalSteps - 1);

  useEffect(() => {
    let rafId = 0;
    let running = false;

    const readProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const headerOffset = window.innerWidth >= 640 ? 66 : 60;
      const scrollable = Math.max(1, el.offsetHeight - (vh - headerOffset));
      const raw = (headerOffset - rect.top) / scrollable;
      targetProgressRef.current = Math.max(0, Math.min(1, raw));
    };

    const tick = () => {
      const diff = targetProgressRef.current - smoothProgressRef.current;
      if (Math.abs(diff) > 0.0004) {
        smoothProgressRef.current += diff * 0.14;
        setSmoothProgress(smoothProgressRef.current);
        rafId = requestAnimationFrame(tick);
      } else {
        smoothProgressRef.current = targetProgressRef.current;
        setSmoothProgress(smoothProgressRef.current);
        running = false;
      }
    };

    const onScroll = () => {
      readProgress();
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    readProgress();
    smoothProgressRef.current = targetProgressRef.current;
    setSmoothProgress(smoothProgressRef.current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const scrollToStep = useCallback(
    (stepIdx: number) => {
      const el = sectionRef.current;
      if (!el || totalSteps <= 1) return;
      const vh = window.innerHeight || 900;
      const headerOffset = window.innerWidth >= 640 ? 66 : 60;
      const scrollable = Math.max(1, el.offsetHeight - (vh - headerOffset));
      const docTop = el.getBoundingClientRect().top + window.scrollY;
      // Land squarely in the middle of each step band so the state feels crisp and locked
      const targetRatio = (stepIdx + 0.08) / totalSteps;
      const safeRatio = stepIdx === maxStep ? 0.99 : Math.min(0.99, targetRatio);
      window.scrollTo({
        top: docTop - headerOffset + safeRatio * scrollable,
        behavior: 'smooth',
      });
    },
    [totalSteps, maxStep]
  );

  // Map 0..1 evenly into 5 discrete active chapters (user must finish all 5 scrolls before exiting!)
  const floatStep = smoothProgress * totalSteps;
  const activeIdx = Math.min(maxStep, Math.max(0, Math.floor(floatStep)));
  const localProgress = Math.min(1, Math.max(0, floatStep - activeIdx));
  const active = stageData[activeIdx] ?? stageData[0];

  if (!active || !active.category || !active.featured) return null;

  const { theme, category, products, featured, gallery } = active;
  // Subtle scroll-linked parallax inside each chapter (0 -> 1)
  const heroLift = (0.5 - localProgress) * 18;

  return (
    <section
      id="gloves-leather-showcase"
      ref={sectionRef}
      aria-label="Gloves, Safety Gears & Leather Goods Scroll Showcase"
      className="relative z-20 h-[480vh] w-full"
    >
      {/* STICKY LOCKED STAGE — stays pinned until all 5 categories are scrolled through */}
      <div
        className={`sticky top-[60px] sm:top-[66px] h-[calc(100dvh-60px)] sm:h-[calc(100dvh-66px)] w-full overflow-hidden transition-colors duration-500 ease-out ${theme.bgClass} ${theme.textClass}`}
      >
        {/* Decorative Giant Background Index Numeral */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <span
            style={{
              color: theme.ghostColor,
              transform: `translate3d(${(localProgress - 0.5) * -40}px, 0, 0)`,
            }}
            className="font-display font-black leading-none text-[38vw] sm:text-[28vw] tracking-tighter transition-colors duration-500"
          >
            {category.indexLabel}
          </span>
        </div>

        {/* Subtle Architectural Diagonal Stripe Accent */}
        <div
          aria-hidden="true"
          style={{
            background: `linear-gradient(125deg, ${theme.accentHex}22 0%, transparent 45%, ${theme.accentHex}14 100%)`,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        />

        {/* Top Progress Hairline */}
        <div className="absolute inset-x-0 top-0 z-20 h-[3px] bg-black/15">
          <div
            style={{
              width: `${smoothProgress * 100}%`,
              backgroundColor: theme.accentHex,
            }}
            className="h-full transition-[background-color] duration-300"
          />
        </div>

        {/* MAIN STAGE CONTENT — strict vertical budgets guarantee ZERO overlap */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between gap-2.5 sm:gap-3 px-4 py-3 sm:px-8 sm:py-5 overflow-hidden">
          {/* Top Bar: Step Pills (01..05) + Counter */}
          <div className="flex shrink-0 items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {stageData.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={item.theme.id}
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    style={
                      isActive
                        ? {
                            backgroundColor: theme.accentHex,
                            color:
                              item.theme.isDark &&
                              item.theme.id === 'boxing-mma-gloves'
                                ? '#ffffff'
                                : '#0f1012',
                          }
                        : undefined
                    }
                    className={`shrink-0 rounded-full px-2.5 sm:px-3.5 py-1 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      isActive
                        ? 'shadow-md'
                        : theme.isDark
                        ? 'bg-white/10 text-white/75 hover:bg-white/20'
                        : 'bg-black/8 text-[#0f1012]/70 hover:bg-black/15'
                    }`}
                  >
                    <span>{item.category?.indexLabel}</span>
                    <span className="hidden md:inline">
                      {' '}
                      · {item.category?.shortName}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="shrink-0 flex items-center gap-1.5 text-xs font-extrabold tabular-nums">
              <span className={theme.accentTextClass}>0{activeIdx + 1}</span>
              <span className={theme.mutedClass}>/ 0{totalSteps}</span>
            </div>
          </div>

          {/* Center Dynamic Layout — fills remaining height cleanly with zero overflow */}
          <div
            key={category.id}
            className="grid flex-1 min-h-0 overflow-hidden grid-cols-1 lg:grid-cols-12 items-center gap-3 sm:gap-6 lg:gap-10 animate-[fadeSlideIn_380ms_ease-out]"
          >
            {/* Copy + Actions Column */}
            <div
              className={`flex flex-col justify-center space-y-2 sm:space-y-3.5 min-w-0 ${
                theme.flipped
                  ? 'lg:order-2 lg:col-span-7'
                  : 'lg:order-1 lg:col-span-7'
              }`}
            >
              <p
                className={`text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.2em] ${theme.accentTextClass}`}
              >
                {theme.eyebrow}
              </p>

              <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-black uppercase tracking-tight leading-[0.95]">
                {category.name}
              </h2>

              <p
                className={`max-w-lg text-xs sm:text-sm leading-relaxed ${theme.mutedClass}`}
              >
                {theme.tagline}
              </p>

              {/* Featured Product Spec Row */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs">
                <span
                  className={`rounded-md border px-2.5 py-1 font-bold ${theme.boxBorderClass} ${
                    theme.isDark
                      ? 'bg-white/8 text-white'
                      : 'bg-white text-[#0f1012]'
                  }`}
                >
                  {featured.name}
                </span>
                <span className={`font-extrabold ${theme.accentTextClass}`}>
                  From {formatUnitPrice(featured.price)}
                </span>
                <span className={theme.mutedClass}>
                  · {products.length} styles
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenCategory(category.id, 'all')}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] transition-colors cursor-pointer ${theme.accentBgClass}`}
                >
                  <span>View All {products.length} Products</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProduct(featured)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    theme.isDark
                      ? 'border-white/25 text-white hover:bg-white hover:text-[#0f1012]'
                      : 'border-[#0f1012]/25 text-[#0f1012] hover:bg-[#0f1012] hover:text-white'
                  }`}
                >
                  Details
                </button>
              </div>
            </div>

            {/* Hero White-Background Product Box — crisp straight frame, always fits inside middle slot */}
            <div
              className={`flex h-full min-h-0 items-center justify-center ${
                theme.flipped
                  ? 'lg:order-1 lg:col-span-5'
                  : 'lg:order-2 lg:col-span-5'
              }`}
            >
              <button
                type="button"
                onClick={() => onOpenProduct(featured)}
                style={{
                  transform: `translate3d(0, ${Math.round(heroLift * 0.45)}px, 0) scale(${1 + Math.sin(localProgress * Math.PI) * 0.03})`,
                }}
                className={`group relative flex h-full max-h-[190px] sm:max-h-[260px] lg:max-h-[300px] xl:max-h-[340px] aspect-square w-auto max-w-full flex-col items-center justify-center overflow-hidden border-2 bg-white p-5 sm:p-7 pt-9 sm:pt-11 transition-[border-radius,border-color,box-shadow] duration-500 cursor-pointer ${theme.boxBorderClass} ${theme.boxShapeClass.replace('rotate-[-1deg] ', '')}`}
              >
                <span
                  style={{ backgroundColor: theme.accentHex }}
                  className={`absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 rounded-md px-2 py-0.5 text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-sm ${
                    theme.isDark && theme.id === 'boxing-mma-gloves'
                      ? 'text-white'
                      : 'text-[#0f1012]'
                  }`}
                >
                  {featured.moq}
                </span>
                <img
                  src={featured.productCrop.sheetUrl}
                  alt={featured.name}
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            </div>
          </div>

          {/* Bottom Strip: Compact 5 White-Box Products (strict height — NEVER overlaps hero!) */}
          <div className="shrink-0 space-y-2">
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {gallery.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => onOpenProduct(prod)}
                  className={`group flex flex-col overflow-hidden rounded-xl border p-1.5 sm:p-2 text-left transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${theme.cardBgClass}`}
                >
                  <div className="flex h-[58px] sm:h-[78px] lg:h-[90px] xl:h-[104px] w-full items-center justify-center rounded-lg bg-white p-1.5 sm:p-2 overflow-hidden">
                    <img
                      src={prod.productCrop.sheetUrl}
                      alt={prod.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="hidden sm:block pt-1.5 px-0.5 min-w-0">
                    <p className="truncate text-[10px] lg:text-[11px] font-bold leading-tight">
                      {prod.name}
                    </p>
                    <p
                      className={`text-[10px] font-extrabold tabular-nums ${theme.accentTextClass}`}
                    >
                      {formatUnitPrice(prod.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest opacity-75">
              <span>
                {activeIdx < maxStep
                  ? `Scroll down for ${stageData[activeIdx + 1]?.category?.shortName}`
                  : 'Keep scrolling for Outerwear & Apparel'}
              </span>
              <span className="inline-flex items-center gap-1">
                <span>
                  {activeIdx + 1} of {totalSteps}
                </span>
                <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Keyframe for smooth step entry */}
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translate3d(0, 18px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
      `}</style>
    </section>
  );
}
