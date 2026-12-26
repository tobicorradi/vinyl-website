import { GeistSans } from "geist/font/sans";
import "./style.css";
export const metadata = {
  title: "33⅓ · Mi colección",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={GeistSans.className}>
      <body>{children}</body>
    </html>
  );
}
