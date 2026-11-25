import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { AppProvider } from "@/lib/store";
import { AppShell } from "@/components/shell/app-shell";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "House Sports · Sports Meet",
  description: "Our house's students, entries, results, schedule and history for the sports meet.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{var s=JSON.parse(localStorage.getItem("hss-demo-state-v2")||"{}"),d=document.documentElement;if(s.theme==="dark")d.classList.add("dark");var b=s.profile&&s.profile.brand;if(b){d.style.setProperty("--brand-light",b.light);d.style.setProperty("--brand-light-text",b.lightText);d.style.setProperty("--brand-dark",b.dark);d.style.setProperty("--brand-dark-text",b.darkText)}}catch(e){}`}
        </Script>
        <AppProvider>
          <ToastProvider>
            <AppShell>{children}</AppShell>
          </ToastProvider>
        </AppProvider>
      </body>
    </html>
  );
}
