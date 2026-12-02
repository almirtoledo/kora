import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Serif,
  Manrope,
} from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/toast-provider";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "Kora — ideias em movimento",
    template: "%s · Kora",
  },
  description:
    "Um quadro colaborativo para organizar ideias, mover projetos e criar em sintonia.",
  applicationName: "Kora",
  keywords: ["kanban", "produtividade", "colaboração", "projetos"],
};

export const viewport: Viewport = {
  themeColor: "#f3ecdf",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${manrope.variable} ${bricolage.variable} ${instrument.variable} h-full antialiased`}
    >
      <body className="grain min-h-full flex flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}