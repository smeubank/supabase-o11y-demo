import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Supabase Metrics Demo",
  description: "Generate DB traffic to validate Supabase → Grafana metrics dashboards."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}


