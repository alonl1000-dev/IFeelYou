export const SAHAR_CHAT_URL = "https://sahar.org.il/";

export default function EmergencyBar() {
  return (
    <div
      role="complementary"
      aria-label="קווי חירום"
      className="fixed inset-x-0 bottom-0 z-40 bg-emergency text-white"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-2 gap-y-0 px-4 py-1 text-[14px] md:text-[15px]">
        <span className="font-semibold">זקוקים לעזרה עכשיו?</span>
        <a href="tel:1201" className="inline-flex min-h-[44px] items-center px-1 underline underline-offset-4">
          ער"ן 1201
        </a>
        <span aria-hidden="true">·</span>
        <a
          href={SAHAR_CHAT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center px-1 underline underline-offset-4"
        >
          סה"ר
          <span className="sr-only"> (צ׳אט, נפתח בחלון חדש)</span>
        </a>
        <span aria-hidden="true">·</span>
        <a href="tel:101" className="inline-flex min-h-[44px] items-center px-1 underline underline-offset-4">
          מד"א 101
        </a>
      </div>
    </div>
  );
}