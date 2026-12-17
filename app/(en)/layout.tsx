import "../globals.css";
import { Analytics } from "@vercel/analytics/next";
export const metadata = {
  title: {
    default: "Arctic Studio — Independent Web Development",
    template: "%s — Arctic Studio",
  },
  description:
    "We build responsive websites, online stores and web apps. Explore our work at Arctic Studio.",
  icons: { icon: "/mark.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
