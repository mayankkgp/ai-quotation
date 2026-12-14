import React, { useState, useRef, useMemo } from 'react';
import {
  ExternalLink,
  Layers,
  Camera,
  Clock,
  PackageCheck
} from 'lucide-react';
import attributesData from '../../data/attributes.json';
import { QuotationSkeleton } from '../quotations/QuotationSkeleton';
import { MobilePrimaryCtaBar } from './MobilePrimaryCtaBar';

function resolveComposition(item) {
  const comp = item?.specifications?.composition || item?.composition;
  if (comp && /\d%/.test(comp)) return comp;
  if (comp && Array.isArray(attributesData?.composition) && attributesData.composition.includes(comp)) {
    return comp;
  }
  const content = item?.specifications?.content || item?.content;
  if (content && Array.isArray(attributesData?.composition)) {
    const match = attributesData.composition.find((c) =>
      c.toLowerCase().includes(content.toLowerCase())
    );
    if (match) return match;
    return `100% ${content}`;
  }
  return attributesData?.composition?.[0] || '100% Cotton';
}

/**
 * Browser-friendly 2-column Mobile Fabric Card:
 * - Native <a> links (no popup blockers, supports long-press preview & OS share sheet)
 * - Uncluttered swatch overlay with always-accessible touch photo replace button
 * - Selectable SKU, specs, and price in card body so B2B buyers can copy values
 */
function MobileFabricCard({ item, isOverlay, categoryName, totalCount }) {
  const fileInputRef = useRef(null);
  const storageKey = `fabric_custom_img_${item?.id}`;

  const [customImage, setCustomImage] = useState(() => {
    try {
      return typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null;
    } catch {
      return null;
    }
  });

  const candidateUrls = useMemo(() => {
    if (customImage) return [customImage];
    const list = [];
    if (Array.isArray(item?.fabricImageCandidates)) {
      list.push(...item.fabricImageCandidates);
    }
    if (item?.fabricImage && !list.includes(item.fabricImage)) {
      list.push(item.fabricImage);
    }
    return list;
  }, [customImage, item?.fabricImage, item?.fabricImageCandidates]);

  const [candidateIndex, setCandidateIndex] = useState(0);
  const [allCandidatesFailed, setAllCandidatesFailed] = useState(false);

  if (!item) return null;

  const currentSrc = !allCandidatesFailed && candidateUrls.length > 0
    ? candidateUrls[candidateIndex]
    : null;

  const isNoos =
    item.type === 'NOOS' ||
    categoryName === 'NOOS Fabrics' ||
    categoryName === 'NOOS' ||
    (typeof categoryName === 'string' && categoryName.toLowerCase().startsWith('noos'));

  const isStock =
    categoryName === 'Stock Fabrics' ||
    categoryName === 'Stock' ||
    item.type === 'Stock' ||
    (categoryName && categoryName.toLowerCase().startsWith('stock'));

  const cardHref = isOverlay
    ? isStock
      ? 'https://fabrito.in/collection/9sr'
      : 'https://fabrito.in/collection/9t8'
    : `https://fabrito.com/fabrics/${(item.sku || '').toLowerCase()}`;

  const handleImageError = () => {
    if (candidateIndex < candidateUrls.length - 1) {
      setCandidateIndex((prev) => prev + 1);
    } else {
      setAllCandidatesFailed(true);
    }
  };

  const handleFileUpload = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result;
      if (typeof dataUrl === 'string') {
        setCustomImage(dataUrl);
        setAllCandidatesFailed(false);
        try {
          localStorage.setItem(storageKey, dataUrl);
        } catch (err) {
          console.warn('Could not save image to localStorage:', err);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const priceDisplay =
    typeof item.priceFormatted === 'string'
      ? item.priceFormatted.replace(/\$/g, '₹')
      : item.priceBase
      ? `₹${item.priceBase}/${item.unit || 'm'}`
      : item.priceFormatted;

  return (
    <div className="w-full relative bg-white border border-neutral-200/80 active:border-neutral-400 rounded-2xl overflow-hidden shadow-2xs flex flex-col justify-between">
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileUpload(e.target.files[0]);
          }
        }}
      />

      {/* Swatch Media Area */}
      <div
        className="relative h-[124px] w-full flex flex-col justify-between p-2 overflow-hidden select-none"
        style={!currentSrc ? { backgroundColor: item.fabricImage || '#3b82f6' } : undefined}
      >
        {/* Native anchor link covering the swatch photo */}
        <a
          href={cardHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={isOverlay ? `View all ${totalCount} ${categoryName}` : `View ${item.title}`}
          className="absolute inset-0 z-[2]"
        />

        {currentSrc && (
          <img
            src={encodeURI(currentSrc)}
            alt={item.title || 'Fabric swatch'}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/20 pointer-events-none z-[1]" />

        {!currentSrc && !isOverlay && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center text-white/90 cursor-pointer"
          >
            <div className="p-1.5 rounded-full bg-black/40 border border-white/20 mb-1">
              <Camera className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-[10px] font-medium bg-black/40 px-2 py-0.5 rounded-full">
              Add photo
            </span>
          </button>
        )}

        {/* Top Row: Clean Type Label + Touch Camera Replace Button */}
        <div className="relative z-10 flex items-center justify-between gap-1 pointer-events-none">
          <span
            className={`px-1.5 py-0.5 rounded text-[9px] font-semibold tracking-wider uppercase backdrop-blur-md ${
              item.type === 'Stock'
                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30'
                : 'bg-indigo-950/80 text-indigo-300 border border-indigo-500/30'
            }`}
          >
            {item.type}
          </span>

          {currentSrc && !isOverlay && (
            <button
              type="button"
              aria-label="Replace swatch photo"
              title="Replace swatch photo"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="pointer-events-auto w-7 h-7 rounded-full bg-neutral-900/60 active:bg-neutral-900 text-white/90 flex items-center justify-center border border-white/15 backdrop-blur-sm cursor-pointer"
            >
              <Camera className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Bottom Color Label */}
        <div className="relative z-10 flex items-center justify-between gap-1 text-white drop-shadow-xs pointer-events-none">
          <span className="text-[11px] font-medium tracking-tight truncate">
            {item.color}
          </span>
        </div>
      </div>

      {/* Card Specifications (Selectable SKU, Specs, Price + Native Link) */}
      <div className="p-2.5 flex-1 flex flex-col justify-between bg-white gap-2">
        <div className="space-y-1">
          <a
            href={cardHref}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-xs font-semibold text-neutral-900 tracking-tight line-clamp-1 active:underline"
          >
            {item.title}
          </a>

          {item.sku && (
            <div className="text-[10px] font-mono text-neutral-400 truncate select-text">
              {item.sku}
            </div>
          )}

          <div className="text-[11px] text-neutral-600 space-y-0.5 pt-0.5 select-text">
            <p className="font-medium text-neutral-800 truncate">{item.structure}</p>
            <p className="text-neutral-500 text-[10.5px] tabular-nums">
              {item.gsm} gsm · {item.width}
            </p>
            {!isNoos && item.quantityFormatted && (
              <p className="text-neutral-500 text-[10.5px] truncate tabular-nums">
                {item.quantityFormatted} avail.
              </p>
            )}
          </div>
        </div>

        {/* Clean Uncluttered Footer */}
        <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-1.5">
          <span className="text-xs font-bold text-neutral-900 tracking-tight tabular-nums truncate select-text">
            {priceDisplay}
          </span>
          <a
            href={cardHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${item.title}`}
            className="w-6 h-6 -mr-1 rounded-md flex items-center justify-center text-neutral-400 active:text-neutral-900 active:bg-neutral-100 shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* 4th Card Native Anchor "See All" Overlay */}
      {isOverlay && (
        <a
          href={cardHref}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 z-20 bg-black/65 active:bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center p-3 text-center text-white space-y-2.5 select-none"
        >
          <div className="w-9 h-9 rounded-full bg-white/15 border border-white/20 flex items-center justify-center">
            <Layers className="w-4 h-4 text-white" />
          </div>
          <span className="text-xs font-bold tracking-tight tabular-nums">
            View all {totalCount}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white text-neutral-900 text-[11px] font-semibold shadow-md">
            <span>Open Collection</span>
            <ExternalLink className="w-3 h-3" />
          </span>
        </a>
      )}
    </div>
  );
}

/**
 * Fluid Full-Width Selectable Mobile MTO Spec Card
 */
function MobileMtoCard({ item }) {
  if (!item) return null;
  const specs = item.specifications || {};
  const composition = resolveComposition(item);
  const structure = specs.structure || item.structure;
  const gsm = specs.gsm || item.gsm;
  const rawPrice = specs.price || item.price;
  const price = typeof rawPrice === 'string'
    ? rawPrice.replace(/\$/g, '₹')
    : (typeof rawPrice === 'number' ? `₹${rawPrice}/${item.unit || 'm'}` : rawPrice);
  const greigeMoq = specs.greigeMoq || item.greigeMoq;
  const dyeingTechnique = specs.dyeingTechnique || item.dyeingTechnique;
  const dyeingMoq = specs.dyeingMoq || item.dyeingMoq;
  const printingTechnique = specs.printingTechnique || item.printingTechnique;
  const printingMoq = specs.printingMoq || item.printingMoq;
  const tat = specs.tat || item.tat;

  const coreSpecs = [composition, structure, gsm].filter(Boolean);

  return (
    <div className="w-full bg-white border border-neutral-200/80 rounded-2xl p-3.5 shadow-2xs space-y-2.5 select-text">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-[13px] font-semibold text-neutral-900 tracking-tight">
            {item.title}
          </h4>
          {coreSpecs.length > 0 && (
            <p className="text-[11.5px] text-neutral-500 mt-0.5">
              {coreSpecs.join(' · ')}
            </p>
          )}
        </div>

        {price && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-md shrink-0 tabular-nums">
            {price}
          </span>
        )}
      </div>

      {/* Specs Table */}
      <div className="pt-2 border-t border-neutral-100 space-y-1.5 text-xs">
        {greigeMoq && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-neutral-500">Greige Base MOQ</span>
            <span className="font-semibold text-neutral-800 tabular-nums">{greigeMoq}</span>
          </div>
        )}

        {dyeingTechnique && (
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-neutral-500 shrink-0">Dyeing</span>
            <span className="font-semibold text-neutral-800 text-right tabular-nums">
              {dyeingTechnique}
              {dyeingMoq && dyeingMoq !== 'NA' && (
                <span className="font-normal text-neutral-500 ml-1">(MOQ: {dyeingMoq})</span>
              )}
            </span>
          </div>
        )}

        {printingTechnique && (
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-neutral-500 shrink-0">Printing</span>
            <span className="font-semibold text-neutral-800 text-right tabular-nums">
              {printingTechnique}
              {printingMoq && printingMoq !== 'NA' && (
                <span className="font-normal text-neutral-500 ml-1">(MOQ: {printingMoq})</span>
              )}
            </span>
          </div>
        )}
      </div>

      {/* Footer TAT */}
      {tat && (
        <div className="pt-2 border-t border-neutral-100 flex items-center gap-1.5 text-[11px] text-neutral-500">
          <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          <span>
            Turnaround: <strong className="text-neutral-700 font-semibold">{tat}</strong>
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * MobileQuotationView Component
 * Document-scrollable quotation view allowing mobile browser URL bar auto-collapse,
 * with interactive category filters, native link fabric cards, and sticky bottom CTA bar.
 */
export function MobileQuotationView({
  activeQuoteId,
  authState,
  quoteData,
  isProcessing = false,
  isSessionLoading = false
}) {
  const [categoryFilter, setCategoryFilter] = useState('all');

  const stockCards = quoteData?.stockCards || [];
  const noosCards = quoteData?.noosCards || [];
  const mtoQuotes = quoteData?.mtoQuotes || [];
  const totalCount = stockCards.length + noosCards.length + mtoQuotes.length;
  const hasAnyMatches = totalCount > 0;

  const filterOptions = [
    { id: 'all', label: 'All', count: totalCount },
    ...(stockCards.length > 0 ? [{ id: 'stock', label: 'Stock', count: stockCards.length }] : []),
    ...(noosCards.length > 0 ? [{ id: 'noos', label: 'NOOS', count: noosCards.length }] : []),
    ...(mtoQuotes.length > 0 ? [{ id: 'mto', label: 'MTO', count: mtoQuotes.length }] : [])
  ];

  const effectiveFilter =
    categoryFilter !== 'all' && !filterOptions.some((o) => o.id === categoryFilter)
      ? 'all'
      : categoryFilter;

  const showStock = (effectiveFilter === 'all' || effectiveFilter === 'stock') && stockCards.length > 0;
  const showNoos = (effectiveFilter === 'all' || effectiveFilter === 'noos') && noosCards.length > 0;
  const showMto = (effectiveFilter === 'all' || effectiveFilter === 'mto') && mtoQuotes.length > 0;

  return (
    <section className="flex-1 flex flex-col bg-neutral-50/50">
      <div className="flex-1 px-3.5 py-3.5 space-y-5">
        {isProcessing || isSessionLoading ? (
          <QuotationSkeleton
            title={isSessionLoading ? 'Loading Quotation...' : 'Analyzing Specifications...'}
          />
        ) : !hasAnyMatches ? (
          <div className="min-h-[280px] flex flex-col items-center justify-center text-center p-6">
            <div className="w-11 h-11 rounded-2xl bg-neutral-100 text-neutral-500 flex items-center justify-center mb-3 border border-neutral-200">
              <PackageCheck className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-semibold text-neutral-800 mb-1">
              No Fabric Quotations Available
            </h4>
            <p className="text-xs text-neutral-500 max-w-[240px] leading-relaxed">
              No matching fabric options found for these filter specifications.
            </p>
          </div>
        ) : (
          <>
            {/* Interactive Category Filter Controls */}
            {filterOptions.length > 2 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-0.5 px-0.5 select-none">
                {filterOptions.map((opt) => {
                  const isActive = effectiveFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCategoryFilter(opt.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-neutral-900 text-white shadow-2xs'
                          : 'bg-white border border-neutral-200/90 text-neutral-600 active:bg-neutral-100'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          isActive ? 'text-neutral-300' : 'text-neutral-400'
                        }`}
                      >
                        {opt.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Stock Fabrics */}
            {showStock && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between select-none">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[13px] font-semibold text-neutral-900 tracking-tight">
                      Stock Fabrics
                    </h3>
                    <span className="text-xs text-neutral-400 font-mono tabular-nums">
                      {stockCards.length}
                    </span>
                  </div>
                  {stockCards.length > 4 && (
                    <a
                      href="https://fabrito.in/collection/9sr"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[32px] px-1 inline-flex items-center gap-1 text-xs font-medium text-neutral-700 active:text-neutral-900"
                    >
                      <span>See all ({stockCards.length})</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {stockCards.slice(0, 4).map((card, index) => (
                    <MobileFabricCard
                      key={card.id}
                      item={card}
                      isOverlay={stockCards.length > 4 && index === 3}
                      categoryName="Stock Fabrics"
                      totalCount={stockCards.length}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* NOOS Fabrics */}
            {showNoos && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between select-none">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[13px] font-semibold text-neutral-900 tracking-tight">
                      NOOS Fabrics
                    </h3>
                    <span className="text-xs text-neutral-400 font-mono tabular-nums">
                      {noosCards.length}
                    </span>
                  </div>
                  {noosCards.length > 4 && (
                    <a
                      href="https://fabrito.in/collection/9t8"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[32px] px-1 inline-flex items-center gap-1 text-xs font-medium text-neutral-700 active:text-neutral-900"
                    >
                      <span>See all ({noosCards.length})</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {noosCards.slice(0, 4).map((card, index) => (
                    <MobileFabricCard
                      key={card.id}
                      item={card}
                      isOverlay={noosCards.length > 4 && index === 3}
                      categoryName="NOOS Fabrics"
                      totalCount={noosCards.length}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* MTO Fabrics */}
            {showMto && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 select-none">
                  <h3 className="text-[13px] font-semibold text-neutral-900 tracking-tight">
                    MTO Fabrics
                  </h3>
                  <span className="text-xs text-neutral-400 font-mono tabular-nums">
                    {mtoQuotes.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {mtoQuotes.map((quote) => (
                    <MobileMtoCard key={quote.id} item={quote} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Sticky Bottom Primary CTA Bar */}
      {!isProcessing && !isSessionLoading && hasAnyMatches && (
        <MobilePrimaryCtaBar authState={authState} activeQuoteId={activeQuoteId} />
      )}
    </section>
  );
}
