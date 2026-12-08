import type { Metadata } from "next";
import { Fraunces, Inter, Noto_Sans_Telugu } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const telugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-telugu",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://telugucourses.in"),
  title: {
    default: "TeluguCourses — Learn job-ready skills in Telugu",
    template: "%s · TeluguCourses",
  },
  description:
    "Practical, project-based courses taught in Telugu. Learn web development, data science, design and more — free while we are in beta.",
  openGraph: {
    title: "TeluguCourses — Learn job-ready skills in Telugu",
    description:
      "Practical, project-based courses taught in Telugu. Free while we are in beta.",
    siteName: "TeluguCourses",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${fraunces.variable} ${telugu.variable} font-sans text-ink antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
