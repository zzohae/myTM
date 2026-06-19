import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

const appDescription =
  "진짜로 몰라서 만든 1인용 일정+투두 관리 앱";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: "뭐해야됨",
  description: appDescription,
  applicationName: "뭐해야됨",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "뭐해야됨",
  },
  formatDetection: {
    telephone: false,
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "뭐해야됨?",
    description: appDescription,
    locale: "ko_KR",
    type: "website",
    images: [
      {
        url: "/og/image.png",
        width: 1024,
        height: 537,
        alt: "뭐해야됨? — 진짜로 몰라서 만든 1인용 일정+투두 관리 앱",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "뭐해야됨?",
    description: appDescription,
    images: ["/og/image.png"],
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#fafafa",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-dvh">
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
