import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kāikǒu · Speak Mandarin",
  description: "Five personal Mandarin study programs and a shared speaking room.",
  robots: { index:false, follow:false },
  icons: { icon:"/mark.svg" }
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
