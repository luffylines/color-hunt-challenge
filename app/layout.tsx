import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Color Hunt — Find it. Snap it. Win it.",
  description:
    "The real-world color hunt party game. Challenge your friends, beat the clock, and climb the leaderboard.",
  applicationName: "Color Hunt",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Color Hunt",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090b12",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
