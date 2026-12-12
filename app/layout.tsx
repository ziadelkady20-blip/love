import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "إلى يبسبوستي ♡", description: "هدية حب صغيرة من معاذ لبسنت" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}