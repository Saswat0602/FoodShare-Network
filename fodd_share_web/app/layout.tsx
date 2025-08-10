import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ReduxProvider } from "@/components/providers/redux-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { RealTimeProvider } from "@/components/RealTimeProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ConditionalLayout } from "@/components/layout/conditional-layout";
import { AuthWrapper } from "@/components/auth/AuthWrapper";
import { ThemeWrapper } from "@/components/providers/theme-wrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FoodShare Network - Connect, Share, Reduce Waste",
  description: "A platform for sharing surplus food, reducing waste, and building community connections.",
  keywords: ["food sharing", "community", "sustainability", "reduce waste", "donations"],
  authors: [{ name: "FoodShare Network Team" }],
  robots: "index, follow",
  openGraph: {
    title: "FoodShare Network",
    description: "Connect, Share, Reduce Waste",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "FoodShare Network",
    description: "Connect, Share, Reduce Waste",
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ReduxProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <ThemeWrapper>
              <ToastProvider>
                <ErrorBoundary>
                  <RealTimeProvider>
                    <AuthWrapper>
                      <ConditionalLayout>
                        {children}
                      </ConditionalLayout>
                    </AuthWrapper>
                  </RealTimeProvider>
                </ErrorBoundary>
              </ToastProvider>
            </ThemeWrapper>
          </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
