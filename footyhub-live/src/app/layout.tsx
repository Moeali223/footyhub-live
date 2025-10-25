import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar"; // Assuming Navbar will contain the theme toggle

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FootyHub Live",
  description: "Watch live soccer matches, see schedules, and replay games.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-background text-foreground`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <div id="ad-banner-top" className="w-full h-16 bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">Top Ad Banner Placeholder</div>
          <Navbar />
          <main className="container mx-auto p-4">
            {children}
          </main>
          <div id="ad-banner-bottom" className="w-full h-16 bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">Bottom Ad Banner Placeholder</div>
        </ThemeProvider>
      </body>
    </html>
  );
}

