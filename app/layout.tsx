import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP, Roboto } from "next/font/google";
import { AdSlot } from "@/components/AdSlot";
import "./globals.css";

// M3 の標準書体 Roboto ＋ 日本語用の Noto Sans JP
const roboto = Roboto({
  variable: "--font-roboto",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "nomoca（ノモカ）- 飲んだ種類・杯数ランキング",
  description: "飲み会で飲んだお酒の種類や杯数を記録して、みんなで目標をめざそう！リアルタイムでランキング表示",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#18120b" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${roboto.variable} ${notoSansJp.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <div className="flex flex-1 flex-col">{children}</div>
        <footer className="mx-auto w-full max-w-2xl px-4 pt-4 pb-8">
          <AdSlot slot="footer" />
          <p className="mt-4 text-center body-small text-on-surface-variant">
            会員登録なし・無料 ／ お酒は20歳になってから、ほどほどに。
          </p>
        </footer>
      </body>
    </html>
  );
}
