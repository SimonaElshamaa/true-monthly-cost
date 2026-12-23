import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "True monthly cost",
  description:
    "See what a home in Sweden could really cost each month, explained in simple English.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
          {children}
        </div>
        <footer className="border-t border-foreground/20 px-4 py-6 text-center text-sm">
          All results are estimates, not financial advice. All homes are
          invented.
        </footer>
      </body>
    </html>
  );
}
