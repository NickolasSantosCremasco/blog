import Footer from './components/footer/Footer'
import Navbar from './components/navbar/Navbar'
import PageLoader from './components/Loader/PageLoader'
import './globals.css'
import { Inter } from 'next/font/google'
import { ThemeContextProvider } from '../context/ThemeContext'
import ThemeProvider from '../providers/ThemeProvider'
import AuthProvider from '../providers/AuthProvider'
import { Analytics } from "@vercel/analytics/next"
import { GoogleAnalytics } from '@next/third-parties/google'

const inter = Inter({ subsets: ['latin'] })

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://nickolascremascoblog.vercel.app"

export const metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Nickolas Blog | Tecnologia, Código, Empreendedorismo e Finanças",
    template: "%s | Nickolas Blog",
  },
  description:
    "Artigos práticos sobre desenvolvimento de software, inteligência artificial, Micro-SaaS, finanças pessoais e cultura por Nickolas Cremasco.",
  keywords: [
    "Nickolas Cremasco",
    "Programação",
    "Next.js",
    "Engenharia de Software",
    "Inteligência Artificial",
    "Empreendedorismo",
    "Micro-SaaS",
    "Finanças",
  ],
  authors: [{ name: "Nickolas Cremasco" }],
  creator: "Nickolas Cremasco",
  alternates: {
    types: {
      "application/rss+xml": `${BASE_URL}/feed.xml`,
    },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "Nickolas Blog",
    title: "Nickolas Blog | Tecnologia, Código, Empreendedorismo e Finanças",
    description:
      "Bastidores de desenvolvimento, IA, negócios digitais e finanças direto da prática.",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "Nickolas Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nickolas Blog",
    description:
      "Artigos sobre tecnologia, código, empreendedorismo e finanças.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "google-adsense-account": "ca-pub-3531164172299431",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-br">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3531164172299431"
          crossOrigin="anonymous"
        />
      </head>
      <body className={inter.className}>
        <PageLoader />
        <AuthProvider>
          <ThemeContextProvider>
            <ThemeProvider>
              <div className='container'>
                <div className='wrapper'>
                  <Navbar />
                  {children}
                  <Footer />
                </div>
              </div>
            </ThemeProvider>
          </ThemeContextProvider>
        </AuthProvider>
        <Analytics />
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
      </body>
    </html>
  )
}