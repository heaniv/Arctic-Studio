import "../globals.css";
export const metadata = {
  title: {
    default: "Arctic Studio — Independent Web Development",
    template: "%s — Arctic Studio",
  },
  description:
    "A solo web development studio building responsive websites, online stores and web apps.",
  icons: { icon: "/mark.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
