import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import MobileNav from "@/components/MobileNav";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "StudyCircle — Study together, smarter",
  description:
    "Share notes, ask questions, chat with classmates, and get instant help from your AI study buddy.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-ink-900 font-sans antialiased">
        <AuthProvider>
          <div className="bg-grid-fade min-h-screen">
            <Navbar />
            <main className="pb-24 md:pb-8">{children}</main>
            <MobileNav />
          </div>
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: "#181829",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.08)",
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
