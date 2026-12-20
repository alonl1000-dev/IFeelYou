const HOME_LINK = { to: "/", label: "IFeelYou" };

const BASE_LINKS = [
  { to: "/how-it-works", label: "איך זה עובד" },
  { to: "/about", label: "מי אנחנו" },
];

const PUBLIC_AFTER_MY = [
  { to: "/testimonials", label: "מה אומרים עלינו" },
  { to: "/quality-time", label: "זמן איכות" },
  { to: "/join", label: "הצטרפות מטפלים" },
];

export const MY_LINK = { to: "/my", label: "הפגישות שלי" };
export const THERAPIST_LINK = { to: "/therapist", label: "אזור המטפל" };
export const ADMIN_LINK = { to: "/admin", label: "ניהול" };

// Tab order: IFeelYou, איך זה עובד, מי אנחנו, הפגישות שלי, מה אומרים עלינו,
// הצטרפות מטפלים, אזור המטפל, ניהול. "יציאה" is rendered last by the header.
export const navLinks = (user) => {
  const links = [...BASE_LINKS];
  if (user) links.push(MY_LINK);
  links.push(...PUBLIC_AFTER_MY);
  if (user?.app_role === "admin") links.push(THERAPIST_LINK, ADMIN_LINK);
  else if (user?.app_role === "therapist") links.push(THERAPIST_LINK);
  return links;
};

export const menuLinks = (user) => [HOME_LINK, ...navLinks(user)];