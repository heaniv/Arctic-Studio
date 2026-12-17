import "../globals.css";
export const metadata = {
  title: {
    default: "Arctic Studio — Незалежна вебстудія",
    template: "%s — Arctic Studio",
  },
  description:
    "Ми створюємо адаптивні сайти, інтернет-магазини й вебзастосунки. Перегляньте роботи Arctic Studio.",
  icons: { icon: "/mark.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
