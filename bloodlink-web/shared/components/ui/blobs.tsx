/**
 * Decorative organic shapes echoing the blob lettering in the Blood Link
 * logo. Purely ornamental, so the whole layer is hidden from assistive
 * technology and sits behind content with no pointer interaction.
 */
export function Blobs({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      <svg
        className="absolute -left-24 -top-16 h-[22rem] w-[22rem] animate-float-slow text-brand-100"
        viewBox="0 0 200 200"
        fill="currentColor"
      >
        <path d="M44.7 -58.1C57.1 -47.6 65.4 -32.6 69.4 -16.3C73.5 0 73.3 17.6 65.9 31.3C58.4 45 43.7 54.8 28.3 61.2C12.9 67.6 -3.2 70.6 -19.4 67.3C-35.6 64 -51.9 54.4 -61.4 40.3C-70.9 26.2 -73.6 7.6 -70.1 -9.2C-66.6 -26 -56.9 -41 -43.6 -51.6C-30.3 -62.2 -13.4 -68.4 2.6 -71.5C18.6 -74.6 32.3 -68.6 44.7 -58.1Z" transform="translate(100 100)" />
      </svg>
      <svg
        className="absolute -right-28 top-24 h-[26rem] w-[26rem] animate-float text-brand-50"
        viewBox="0 0 200 200"
        fill="currentColor"
      >
        <path d="M38.5 -52.4C50.9 -43.3 62.4 -32.7 67.1 -19.3C71.8 -6 69.7 10.2 63.1 24.3C56.5 38.4 45.4 50.5 31.8 57.9C18.2 65.3 2.1 68.1 -14.6 66.2C-31.3 64.3 -48.6 57.8 -58.4 45.4C-68.2 33 -70.5 14.8 -68.2 -2.3C-65.9 -19.3 -59 -35.2 -47.4 -44.7C-35.8 -54.2 -19.5 -57.3 -3.6 -53C12.3 -48.7 26.1 -61.5 38.5 -52.4Z" transform="translate(100 100)" />
      </svg>
      <svg
        className="absolute bottom-0 left-1/3 h-56 w-56 animate-float-slow text-brand-50"
        viewBox="0 0 200 200"
        fill="currentColor"
      >
        <path d="M31.9 -44.1C41.3 -35.6 48.7 -25.6 53.5 -13.4C58.3 -1.2 60.4 13.2 55.3 24.5C50.2 35.8 37.8 44 24.5 49.6C11.2 55.2 -3 58.2 -17.4 55.5C-31.8 52.8 -46.4 44.4 -54.3 31.9C-62.2 19.4 -63.4 2.8 -59.3 -11.7C-55.2 -26.2 -45.8 -38.6 -34.1 -46.9C-22.4 -55.2 -8.4 -59.4 2.9 -63.3C14.2 -67.2 22.5 -52.6 31.9 -44.1Z" transform="translate(100 100)" />
      </svg>
    </div>
  );
}
