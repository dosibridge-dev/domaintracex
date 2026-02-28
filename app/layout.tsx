import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Dapplesoft DomainTraceX – Free Domain & IP History Checker Tool Online | WHOIS, DNS & IP Lookup',
  description: 'DomainTraceX is a powerful and free domain & IP history checker tool. Instantly check WHOIS records, DNS lookup, IP address details, hosting provider information, domain age and registration history. No login required. Fast, secure and easy to use.',
  keywords: 'domain history checker, IP history lookup, WHOIS lookup tool, domain age checker, IP address lookup, DNS lookup tool, hosting provider checker, reverse IP lookup, free domain checker online, domain registration history, check domain WHOIS, instant IP lookup',
  alternates: {
    canonical: 'https://domaintracex.dapplesoft.com',
  },
  openGraph: {
    title: 'Dapplesoft DomainTraceX – Free Domain & IP History Checker',
    description: 'Instantly check WHOIS records, DNS lookup, and IP details for any domain.',
    url: 'https://domaintracex.dapplesoft.com',
    siteName: 'DomainTraceX',
    images: [
      {
        url: 'https://picsum.photos/1200/630',
        width: 1200,
        height: 630,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dapplesoft DomainTraceX – Free Domain & IP History Checker',
    description: 'Instantly check WHOIS records, DNS lookup, and IP details for any domain.',
    images: ['https://picsum.photos/1200/630'],
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4283651171007897"
             crossOrigin="anonymous"></script>
      </head>
      <body suppressHydrationWarning className="antialiased bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
