import { Link, createFileRoute } from "@tanstack/react-router";
import { seo } from "@/lib/seo";

const PARAGRAPHS = [
  "בקבוצת IFeelYou אנחנו מאמינים, שלכל אדם יש את הכוח לשנות את חייו, מחשבותיו והתנהגותו.",
  "יוזמה ייחודית זו נולדה לאור המצב הקשה שפקד את מדינתנו, ובעקבות האירוע החלטנו להציע את השירות ללא עלות לתקופת הלחימה. המטרה העיקרית מבחינתנו היא לאפשר לכם להתגבר על מכשולים אישים אשר משבשים לכם את ההתנהלות היומית, כדוגמת טיפול בכעסים, התפרצויות זעם, וויסות חושים, בעיות שינה ועוד.",
  "היועצים המתנדבים שלנו, יסייעו לכם לטפל באותם כאבים ומכשולים בטכניקות טיפוליות בשיטת ה-NLP, ויעניקו לכם את המיטב, בזכות הידע שרכשו ואהבת המקצוע והאדם.",
  "באתר זה תוכלו להזמין את השירות שיתאים עבורכם, וכן את היועץ המבוקש, זאת בהתאם לזמינותו.",
  "IFeelYou מקווים לשפר את יומך, ולאפשר לכם לפחות חיוך אחד נוסף ביום 😊.",
];

export const Route = createFileRoute("/_site/about")({
  head: () =>
    seo(
      "מי אנחנו",
      "IFeelYou – יוזמה התנדבותית לחיבור בין אנשים הזקוקים לתמיכה רגשית לבין יועצים מתנדבים מוסמכים, ללא עלות.",
    ),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-12 md:pt-16">
      <h1 className="text-page-title">מי אנחנו?</h1>
      <div className="prose-width mt-6 space-y-5 text-[17px] leading-relaxed md:text-[18px]">
        {PARAGRAPHS.map((p, i) => (
          <p key={i} className={i === 0 ? "text-card-title" : undefined}>
            {p}
          </p>
        ))}
      </div>
      <Link to="/start" className="btn-primary mt-10">
        אני רוצה לדבר עם מישהו
      </Link>
    </div>
  );
}