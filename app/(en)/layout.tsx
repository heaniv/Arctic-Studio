import "../globals.css";
import { Analytics } from "@vercel/analytics/next";
import { pageMetadata } from "../seo";
export const metadata = pageMetadata(
  "en",
  "Arctic Studio — Independent Web Development",
  "We build responsive websites, online stores and web apps. Explore our work at Arctic Studio.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
