import "./globals.css";

export const metadata = {
  title: "J.A.R.V.I.S",
  description: "Personal AI assistant",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
