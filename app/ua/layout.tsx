import "../globals.css";
import { pageMetadata } from "../seo";
export const metadata = pageMetadata(
  "uk",
  "Arctic Studio — Незалежна вебстудія",
  "Створюємо адаптивні сайти для бізнесу, портфоліо, онлайн-меню та каталоги. Перегляньте роботи Arctic Studio.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
