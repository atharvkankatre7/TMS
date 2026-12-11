import type { Metadata } from "next";
import "./globals.css";
import { FirmProvider } from "@/context/FirmContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Harshad & Yogesh Roadlines | Fleet & Transport Portal",
  description:
    "Harshad & Yogesh Roadlines Fleet & Transport Management Portal with Dispatch Register, Trip Settlements & Printable Accounting Vouchers",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <FirmProvider>
          <AppShell>{children}</AppShell>
        </FirmProvider>
      </body>
    </html>
  );
}
