export function CrisisBar() {
  return (
    <div className="sticky bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur">
      <div className="container-page flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-[13px]">
        <span className="font-medium">צריכים עזרה עכשיו?</span>
        <a href="tel:1201" className="text-accent underline-offset-2 hover:underline">ער״ן 1201</a>
        <a href="https://sahar.org.il" target="_blank" rel="noreferrer" className="text-accent underline-offset-2 hover:underline">סה״ר, צ׳אט</a>
        <a href="tel:101" className="text-accent underline-offset-2 hover:underline">מד״א 101</a>
      </div>
    </div>
  );
}
