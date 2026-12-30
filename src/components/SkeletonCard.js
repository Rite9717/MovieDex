export const SkeletonCard = () => (
  <div className="bg-white dark:bg-[#141923] rounded-2xl overflow-hidden border border-slate-200/80 dark:border-[#222A3A]">
    <div className="aspect-[2/3] w-full skeleton-shimmer" />
    <div className="p-3.5 space-y-2.5">
      <div className="h-4 w-4/5 rounded skeleton-shimmer" />
      <div className="flex gap-1.5">
        <div className="h-4 w-14 rounded skeleton-shimmer" />
        <div className="h-4 w-12 rounded skeleton-shimmer" />
      </div>
      <div className="h-3 w-full rounded skeleton-shimmer" />
      <div className="h-3 w-2/3 rounded skeleton-shimmer" />
    </div>
  </div>
);

export const SkeletonHero = () => (
  <div className="relative h-[300px] sm:h-[360px] rounded-3xl overflow-hidden border border-slate-200/60 dark:border-[#222A3A] skeleton-shimmer" />
);
