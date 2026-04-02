import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Open Brain — 3D Interactive Explorer",
  description:
    "Explore the human brain in 3D. Click on regions to learn about their functions, from the prefrontal cortex to the brain stem.",
  keywords: [
    "brain",
    "neuroscience",
    "3D",
    "interactive",
    "education",
    "anatomy",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
