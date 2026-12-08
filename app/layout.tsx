import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { preferences } from "@/lib/preferences";
import { LangueProvider } from "./langue";

const poppins = Poppins({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"] });

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await preferences();
  return {
    title: t.titreApp,
    description: t.description,
    appleWebApp: { capable: true, title: "Merix" },
    icons: { icon: "/icon-192.png", apple: "/icon-180.png" },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { clair } = await preferences();
  return { themeColor: clair ? "#eef0fa" : "#07070d" };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { langue, clair } = await preferences();
  return (
    <html lang={langue} data-theme={clair ? "clair" : "sombre"} className={poppins.className}>
      <body>
        <LangueProvider langue={langue}>{children}</LangueProvider>
      </body>
    </html>
  );
}
