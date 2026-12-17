import "../globals.css";
export const metadata = {
  title: {
    default: "Arctic Studio — Незалежна вебстудія",
    template: "%s — Arctic Studio",
  },
  description:
    "Вебстудія одного розробника. Адаптивні сайти, інтернет-магазини й вебзастосунки.",
  icons: { icon: "/mark.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
