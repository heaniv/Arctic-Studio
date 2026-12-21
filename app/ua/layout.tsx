import "../globals.css";
import { Analytics } from "@vercel/analytics/next";
import { pageMetadata } from "../seo";
export const metadata = pageMetadata(
  "uk",
  "Arctic Studio — Незалежна вебстудія",
  "Ми створюємо адаптивні сайти, інтернет-магазини й вебзастосунки. Перегляньте роботи Arctic Studio.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>
        {children}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
