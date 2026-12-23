import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kāikǒu · Speak Mandarin",
  description: "Five personal Mandarin study programs and a shared speaking room.",
  robots: { index:false, follow:false },
  icons: {
    icon: [
      { url: "/kaikou-192.png", type: "image/png", sizes: "192x192" },
      { url: "/kaikou.svg", type: "image/svg+xml", sizes: "any" }
    ],
    apple: { url: "/kaikou-apple.png", type: "image/png", sizes: "180x180" }
  }
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:`try{if(localStorage.getItem("kaikou.appearance")==="moon")document.documentElement.classList.add("moon")}catch{}`}}/></head>
    <body>{children}</body>
  </html>;
}
