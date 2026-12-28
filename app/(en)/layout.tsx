import "../globals.css";
import { pageMetadata } from "../seo";
export const metadata = pageMetadata(
  "en",
  "Arctic Studio — Independent Web Development",
  "We build responsive business websites, portfolios, menus and catalogs. Explore our work at Arctic Studio.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
