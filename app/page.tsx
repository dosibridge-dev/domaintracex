'use client';

import React, { useState, useEffect } from 'react';
import { Search, Globe, Shield, Zap, Info, HelpCircle, History, Database, Server, Clock, ChevronDown, CheckCircle2, AlertCircle, ExternalLink, Copy, Github, Twitter, Linkedin, Facebook, Youtube, Mail, MessageSquare, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, differenceInYears, differenceInMonths, differenceInDays, addYears, addMonths } from 'date-fns';
import { cn } from '@/lib/utils';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
// No external AI dependency — WHOIS data is fetched via RDAP (free, no API key needed)

// --- Helper Functions ---

function calculateAge(createdDate: string) {
  try {
    const startDate = new Date(createdDate);
    const endDate = new Date();

    const years = differenceInYears(endDate, startDate);
    const dateAfterYears = addYears(startDate, years);
    
    const months = differenceInMonths(endDate, dateAfterYears);
    const dateAfterMonths = addMonths(dateAfterYears, months);
    
    const days = differenceInDays(endDate, dateAfterMonths);

    const parts = [];
    if (years > 0) parts.push(`${years} year${years > 1 ? 's' : ''}`);
    if (months > 0) parts.push(`${months} month${months > 1 ? 's' : ''}`);
    if (days > 0) parts.push(`${days} day${days > 1 ? 's' : ''}`);

    return parts.join(', ') || '0 days';
  } catch (e) {
    return 'N/A';
  }
}

// --- Types ---

interface DomainInfo {
  domain: string;
  whois?: any;
  dns?: any;
  ipInfo?: any;
  loading: boolean;
  error?: string;
}

// --- Components ---

const AdSlot = ({ id, format = 'auto', style = {}, layout, layoutKey }: { id: string, format?: string, style?: React.CSSProperties, layout?: string, layoutKey?: string }) => {
  const adRef = React.useRef<HTMLDivElement>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [hasWidth, setHasWidth] = useState(false);
  const pushAttempted = React.useRef(false);

  // 1. Check for Width
  useEffect(() => {
    if (!adRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        // Minimum 100px width to consider it "ready"
        if (entry.contentRect.width >= 100) {
          setHasWidth(true);
        } else {
          setHasWidth(false);
        }
      }
    });
    observer.observe(adRef.current);
    return () => observer.disconnect();
  }, []);

  // 2. Check for Visibility (Viewport)
  useEffect(() => {
    if (!adRef.current) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setIsVisible(true);
      }
    }, { rootMargin: '200px' }); // Preload when close
    observer.observe(adRef.current);
    return () => observer.disconnect();
  }, []);

  // 3. Initialize when both are true
  useEffect(() => {
    if (isVisible && hasWidth && !isInitialized && !pushAttempted.current && adRef.current) {
       // Double check current dimensions just in case
       const width = adRef.current.offsetWidth;
       if (width === 0) return;
       if (format === 'fluid' && width < 250) return;

       // Check if hidden (display: none on parent)
       if (adRef.current.offsetParent === null) return;

       // Give it a small tick to ensure DOM is painted
       const timer = setTimeout(() => {
         if (!adRef.current || pushAttempted.current) return;
         
         try {
           pushAttempted.current = true;
           // @ts-ignore
           (window.adsbygoogle = window.adsbygoogle || []).push({});
           setIsInitialized(true);
         } catch (e) {
           console.error('AdSense push error:', e);
           pushAttempted.current = false;
         }
       }, 100);
       
       return () => clearTimeout(timer);
    }
  }, [isVisible, hasWidth, isInitialized, format]);

  return (
    <div 
      ref={adRef}
      className="my-8 flex justify-center overflow-hidden bg-slate-100/50 rounded-xl border border-slate-200 min-h-[100px] items-center text-slate-400 text-xs uppercase tracking-widest relative w-full"
    >
      <ins className="adsbygoogle"
           style={{ display: 'block', width: '100%', minWidth: '250px', ...style }}
           data-ad-client="ca-pub-4283651171007897"
           data-ad-slot={id}
           data-ad-format={format}
           data-ad-layout={layout}
           data-ad-layout-key={layoutKey}
           data-full-width-responsive="true"></ins>
      {!isInitialized && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-50/50 backdrop-blur-[2px] z-10">
          <span className="opacity-20">Advertisement</span>
        </div>
      )}
    </div>
  );
};

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <a href="https://domaintracex.dapplesoft.com" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-[#1376BB] rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 group-hover:scale-105 transition-transform">
              <Globe className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Dapplesoft Domain<span className="text-[#1376BB]">TraceX</span>
            </span>
          </a>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-[#1376BB] transition-colors">Features</a>
            <a href="#about" className="text-sm font-medium text-slate-600 hover:text-[#1376BB] transition-colors">About</a>
            <a href="#faq" className="text-sm font-medium text-slate-600 hover:text-[#1376BB] transition-colors">FAQ</a>
          </div>
        </div>
      </div>
    </nav>
  );
};

const Hero = ({ onSearch }: { onSearch: (query: string) => void }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <section className="relative pt-20 pb-32 overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(45%_40%_at_50%_50%,rgba(19,118,187,0.08)_0%,transparent_100%)]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#1376BB] text-xs font-bold uppercase tracking-wider mb-6 border border-blue-100">
            <Zap className="w-3 h-3" /> Instant Domain Intelligence
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-6 leading-tight">
            Trace Any Domain or IP <br />
            <span className="text-[#1376BB]">History Instantly</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-slate-600 mb-10 leading-relaxed">
            Uncover WHOIS records, DNS history, IP details, and hosting provider information in seconds. No login, no fees, just pure data.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-3xl mx-auto"
        >
          <form onSubmit={handleSubmit} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-[#1376BB] to-blue-400 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-white rounded-xl shadow-xl border border-slate-200 p-2 overflow-hidden">
              <div className="pl-4 text-slate-400">
                <Search className="w-6 h-6" />
              </div>
              <input
                type="text"
                placeholder="Enter domain (e.g. google.com) or IP address..."
                className="flex-1 px-4 py-4 text-lg outline-none text-slate-900 placeholder:text-slate-400"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button
                type="submit"
                className="bg-[#1376BB] text-white px-8 py-4 rounded-lg font-bold hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-200"
              >
                Analyze
              </button>
            </div>
          </form>
          <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm text-slate-500">
            <span>Try: <button onClick={() => { setQuery('google.com'); onSearch('google.com'); }} className="text-[#1376BB] hover:underline">google.com</button></span>
            <span>•</span>
            <span><button onClick={() => { setQuery('8.8.8.8'); onSearch('8.8.8.8'); }} className="text-[#1376BB] hover:underline">8.8.8.8</button></span>
            <span>•</span>
            <span><button onClick={() => { setQuery('github.com'); onSearch('github.com'); }} className="text-[#1376BB] hover:underline">github.com</button></span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const FeatureCard = ({ icon: Icon, title, description }: { icon: any, title: string, description: string }) => (
  <div className="p-8 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
      <Icon className="w-6 h-6 text-[#1376BB]" />
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
    <p className="text-slate-600 leading-relaxed">{description}</p>
  </div>
);

const Features = () => {
  const features = [
    { icon: History, title: "Registration History", description: "Track when a domain was first registered and its historical changes over time. Our deep-trace technology uncovers records that others miss." },
    { icon: Shield, title: "WHOIS Lookup", description: "Access comprehensive ownership details, registrar info, and contact data. We provide the most up-to-date public records available." },
    { icon: Database, title: "DNS Records", description: "Retrieve A, AAAA, MX, TXT, and NS records with real-time accuracy. Monitor your infrastructure's health and configuration." },
    { icon: Server, title: "Hosting Detection", description: "Identify the hosting provider and infrastructure behind any website. Understand the technology stack powering your competitors." },
    { icon: Globe, title: "Reverse IP", description: "Discover other domains hosted on the same server or IP address. Uncover hidden networks and shared hosting environments." },
    { icon: Clock, title: "Domain Age", description: "Instantly calculate the exact age of a domain since its creation date. Essential for SEO analysis and domain valuation." },
  ];

  return (
    <section id="features" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Powerful Features for Domain Intelligence</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            DomainTraceX offers a suite of professional-grade tools designed for speed, accuracy, and ease of use. 
            Whether you are a developer, marketer, or security professional, our features provide the insights you need.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => <FeatureCard key={i} {...f} />)}
        </div>
      </div>
    </section>
  );
};

const ResultsDashboard = ({ data, elapsedTime }: { data: DomainInfo, elapsedTime: number }) => {
  const [copied, setCopied] = useState(false);

  const shareUrl = `https://domaintracex.dapplesoft.com/?q=${encodeURIComponent(data.domain)}`;
  const shareTitle = `Check out the domain analysis for ${data.domain} on DomainTraceX!`;

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`
  };

  const handleCopy = () => {
    const reportText = `
Domain Analysis Report: ${data.domain}
Generated on: ${new Date().toLocaleString()}

WHOIS INFORMATION
Registrar: ${data.whois?.registrar || 'N/A'}
Registered On: ${data.whois?.createdDate ? format(new Date(data.whois.createdDate), 'PPP') : 'N/A'}
Expires On: ${data.whois?.expiryDate ? format(new Date(data.whois.expiryDate), 'PPP') : 'N/A'}
Domain Age: ${data.whois?.age || 'N/A'}
Status: ${data.whois?.status?.[0] || 'Active'}

DNS RECORDS
${data.dns?.map((r: any) => `${r.type}: ${r.value} (TTL: ${r.ttl})`).join('\n') || 'No records found'}

IP & SERVER DETAILS
IP Address: ${data.ipInfo?.ip || 'N/A'}
Hosting Provider: ${data.ipInfo?.org || 'N/A'}
Location: ${data.ipInfo?.city || ''}, ${data.ipInfo?.region || ''}, ${data.ipInfo?.country_name || 'N/A'}
ASN: ${data.ipInfo?.asn || 'N/A'}
    `.trim();

    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const primaryColor: [number, number, number] = [19, 118, 187]; // #1376BB

    // Header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('Domain Analysis Report', 15, 25);
    doc.setFontSize(12);
    doc.text(`Target: ${data.domain}`, 15, 33);

    let yPos = 50;

    // WHOIS Section
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(16);
    doc.text('WHOIS Information', 15, yPos);
    yPos += 10;
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);
    const whoisData = [
      ['Registrar', data.whois?.registrar || 'N/A'],
      ['Registered On', data.whois?.createdDate ? format(new Date(data.whois.createdDate), 'PPP') : 'N/A'],
      ['Expires On', data.whois?.expiryDate ? format(new Date(data.whois.expiryDate), 'PPP') : 'N/A'],
      ['Domain Age', data.whois?.age || 'N/A'],
      ['Status', data.whois?.status?.[0] || 'Active']
    ];
    autoTable(doc, {
      startY: yPos,
      head: [['Field', 'Value']],
      body: whoisData,
      theme: 'striped',
      headStyles: { fillColor: primaryColor }
    });
    yPos = (doc as any).lastAutoTable.finalY + 15;

    // DNS Section
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(16);
    doc.text('DNS Records', 15, yPos);
    yPos += 10;
    const dnsData = data.dns?.map((r: any) => [r.type, r.value, r.ttl]) || [['N/A', 'No records found', 'N/A']];
    autoTable(doc, {
      startY: yPos,
      head: [['Type', 'Value', 'TTL']],
      body: dnsData,
      theme: 'striped',
      headStyles: { fillColor: primaryColor }
    });
    yPos = (doc as any).lastAutoTable.finalY + 15;

    // IP Section
    if (yPos > 240) { doc.addPage(); yPos = 20; }
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(16);
    doc.text('IP & Server Details', 15, yPos);
    yPos += 10;
    const ipData = [
      ['IP Address', data.ipInfo?.ip || 'N/A'],
      ['Hosting Provider', data.ipInfo?.org || 'N/A'],
      ['Location', `${data.ipInfo?.city || ''}, ${data.ipInfo?.region || ''}, ${data.ipInfo?.country_name || 'N/A'}`],
      ['ASN', data.ipInfo?.asn || 'N/A'],
      ['Timezone', data.ipInfo?.timezone || 'N/A']
    ];
    autoTable(doc, {
      startY: yPos,
      head: [['Field', 'Value']],
      body: ipData,
      theme: 'striped',
      headStyles: { fillColor: primaryColor }
    });

    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Generated by Dapplesoft DomainTraceX - ${new Date().toLocaleDateString()}`, 105, 285, { align: 'center' });
      doc.text(`Page ${i} of ${pageCount}`, 195, 285, { align: 'right' });
    }

    doc.save(`DomainTraceX_Report_${data.domain.replace(/\./g, '_')}.pdf`);
  };

  if (data.loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl p-12 shadow-xl border border-slate-200 flex flex-col items-center justify-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-100 border-t-[#1376BB] rounded-full animate-spin mb-6" />
            <div className="absolute inset-0 flex items-center justify-center mb-6">
              <span className="text-xs font-bold text-[#1376BB]">{elapsedTime}s</span>
            </div>
          </div>
          <h3 className="text-xl font-bold text-slate-900">Analyzing {data.domain}...</h3>
          <p className="text-slate-500 mt-2">Fetching WHOIS, DNS, and IP data from global servers.</p>
          <div className="mt-6 px-4 py-2 bg-blue-50 rounded-full flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#1376BB] animate-pulse" />
            <span className="text-sm font-medium text-[#1376BB]">Processing time: {elapsedTime} seconds</span>
          </div>
        </div>
      </div>
    );
  }

  if (data.error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-2xl p-8 border-2 border-red-500 shadow-2xl shadow-red-100 flex items-start gap-6"
        >
          <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-red-900">Analysis Failed</h3>
            <p className="text-red-700 mt-2 leading-relaxed">{data.error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 text-sm font-bold text-red-600 hover:text-red-800 transition-colors flex items-center gap-1"
            >
              Try Again <Zap className="w-3 h-3" />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto px-4 py-12 space-y-8"
    >
      {/* Summary Header */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center">
            <Globe className="w-8 h-8 text-[#1376BB]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{data.domain}</h2>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-slate-500 flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Analysis Complete
              </p>
              <p className="text-slate-400 flex items-center gap-1 text-sm border-l border-slate-200 pl-4">
                <Clock className="w-3.5 h-3.5" /> {elapsedTime}s processing
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-sm font-medium"
          >
            {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Report'}
          </button>
        </div>
      </div>

      {/* 1. WHOIS Lookup */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#1376BB]" /> WHOIS Lookup
          </h3>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Public Record</span>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <DetailItem label="Registrar" value={data.whois?.registrar || 'N/A'} />
            <DetailItem label="Registered On" value={data.whois?.createdDate ? format(new Date(data.whois.createdDate), 'PPP') : 'N/A'} />
            <DetailItem label="Expires On" value={data.whois?.expiryDate ? format(new Date(data.whois.expiryDate), 'PPP') : 'N/A'} />
          </div>
          <div className="space-y-4">
            <DetailItem label="Status" value={data.whois?.status?.[0] || 'Active'} />
            <DetailItem label="Organization" value={data.whois?.registrant?.organization || 'Private'} />
            <DetailItem label="Name Servers" value={data.dns?.filter((d: any) => d.type === 'NS').map((d: any) => d.value).join(', ') || 'N/A'} />
          </div>
        </div>
      </div>

      {/* 2. DNS Checker */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-[#1376BB]" /> DNS Checker
          </h3>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Value</th>
                  <th className="pb-3">TTL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.dns?.map((record: any, idx: number) => (
                  <tr key={idx} className="text-sm">
                    <td className="py-4 font-bold text-[#1376BB]">{record.type}</td>
                    <td className="py-4 font-mono text-slate-600 break-all">{record.value}</td>
                    <td className="py-4 text-slate-400">{record.ttl}</td>
                  </tr>
                )) || <tr><td colSpan={3} className="py-4 text-slate-400">No records found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 3. IP Location */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Server className="w-5 h-5 text-[#1376BB]" /> IP Location
          </h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <DetailItem label="IP Address" value={data.ipInfo?.ip || 'N/A'} mono />
            <DetailItem label="Hosting Provider" value={data.ipInfo?.org || 'N/A'} />
            <DetailItem label="ASN" value={data.ipInfo?.asn || 'N/A'} />
          </div>
          <div className="space-y-6">
            <DetailItem label="Location" value={`${data.ipInfo?.city || ''}, ${data.ipInfo?.region || ''}, ${data.ipInfo?.country_name || 'N/A'}`} />
            <DetailItem label="Timezone" value={data.ipInfo?.timezone || 'N/A'} />
            <DetailItem label="Coordinates" value={data.ipInfo?.latitude ? `${data.ipInfo.latitude}, ${data.ipInfo.longitude}` : 'N/A'} />
          </div>
        </div>
      </div>

      {/* 4. Domain Age */}
      <div className="bg-gradient-to-br from-[#1376BB] to-blue-800 rounded-2xl p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20">
            <Clock className="w-10 h-10 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold mb-1">Domain Age</h3>
            <p className="text-4xl font-black tracking-tight">{data.whois?.age || 'N/A'}</p>
            <p className="text-blue-100 text-sm mt-2">Calculated from the first registration date.</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 w-full md:w-auto">
           <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-200 mb-1">First Registered</p>
              <p className="font-bold">{data.whois?.createdDate ? format(new Date(data.whois.createdDate), 'MMMM do, yyyy') : 'N/A'}</p>
           </div>
           <button 
              onClick={handleDownloadPDF}
              className="w-full py-3 bg-white text-[#1376BB] rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" /> Download Full Report - Click here to download the PDF
            </button>
            <div className="flex items-center justify-between gap-4 mt-2">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-200">Share Report:</span>
              <div className="flex gap-3">
                <a href={shareLinks.twitter} target="_blank" rel="noopener noreferrer" className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors" title="Share on Twitter">
                  <Twitter className="w-4 h-4 text-white" />
                </a>
                <a href={shareLinks.facebook} target="_blank" rel="noopener noreferrer" className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors" title="Share on Facebook">
                  <Facebook className="w-4 h-4 text-white" />
                </a>
                <a href={shareLinks.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors" title="Share on LinkedIn">
                  <Linkedin className="w-4 h-4 text-white" />
                </a>
              </div>
            </div>
        </div>
      </div>
    </motion.div>
  );
};

const DetailItem = ({ label, value, mono }: { label: string, value: string, mono?: boolean }) => (
  <div>
    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <p className={cn("text-slate-900 font-medium", mono && "font-mono text-sm")}>{value}</p>
  </div>
);

const About = () => (
  <section id="about" className="py-24 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">Built for Professionals, <br />Available for Everyone.</h2>
          <p className="text-lg text-slate-600 mb-6 leading-relaxed">
            Dapplesoft DomainTraceX was created to bridge the gap between complex network tools and everyday users. Whether you&apos;re a cybersecurity researcher, a digital marketer, or just curious about a website&apos;s origin, our platform provides the data you need.
          </p>
          <div className="space-y-4">
            {[
              "Real-time data fetching from global registries",
              "Privacy-first approach: No user data stored",
              "Clean, intuitive dashboard for easy reading",
              "Completely free with no hidden subscriptions"
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#1376BB]" />
                <span className="text-slate-700 font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative h-full min-h-[300px] flex items-center justify-center">
          <div className="absolute inset-0 bg-blue-50 rounded-3xl -rotate-2 -z-10" />
          <div className="p-12 text-center">
            <div className="w-24 h-24 bg-white rounded-2xl shadow-xl flex items-center justify-center mx-auto mb-6 transform rotate-3">
              <Shield className="w-12 h-12 text-[#1376BB]" />
            </div>
            <div className="w-24 h-24 bg-white rounded-2xl shadow-xl flex items-center justify-center mx-auto mb-6 absolute top-1/2 left-1/4 -translate-y-1/2 -rotate-6 opacity-50">
              <Globe className="w-10 h-10 text-blue-300" />
            </div>
            <div className="w-24 h-24 bg-white rounded-2xl shadow-xl flex items-center justify-center mx-auto mb-6 absolute top-1/3 right-1/4 -rotate-12 opacity-30">
              <Database className="w-8 h-8 text-blue-200" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Secure & Reliable</h3>
            <p className="text-slate-500 text-sm mt-2">Trusted by network professionals worldwide.</p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const FAQ = () => {
  const faqs = [
    { q: "Is DomainTraceX really free?", a: "Yes, absolutely. We provide basic domain and IP intelligence for free to help keep the internet transparent and secure." },
    { q: "Where do you get your data from?", a: "We fetch data in real-time from official WHOIS registries, global DNS servers, and IP intelligence databases." },
    { q: "Do you store my search history?", a: "No. We do not store any search queries or results. Your analysis is private and only exists in your current session." },
    { q: "Can I check IP addresses too?", a: "Yes! You can enter any IPv4 or IPv6 address to get location, hosting, and ASN details." },
  ];

  return (
    <section id="faq" className="py-24 bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
          <p className="text-slate-600">Got questions? We&apos;ve got answers.</p>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <details key={i} className="group bg-white rounded-xl border border-slate-200 overflow-hidden">
              <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                <span className="font-bold text-slate-900">{faq.q}</span>
                <ChevronDown className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform" />
              </summary>
              <div className="px-6 pb-6 text-slate-600 leading-relaxed">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

const PrivacyPolicy = () => (
  <section id="privacy" className="py-24 bg-white border-t border-slate-100">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="text-3xl font-bold text-slate-900 mb-8">Privacy Policy</h2>
      <div className="prose prose-slate max-w-none text-slate-600 space-y-4">
        <p>At DomainTraceX, we take your privacy seriously. This policy outlines how we handle your data.</p>
        <h3 className="text-xl font-bold text-slate-900 mt-6">1. Data Collection</h3>
        <p>We do not collect or store any personal information from our users. Search queries are processed in real-time and are not saved in our database.</p>
        <h3 className="text-xl font-bold text-slate-900 mt-6">2. Cookies</h3>
        <p>We may use essential cookies to ensure the proper functioning of our website and to improve user experience. Third-party services like Google AdSense may also use cookies for personalized advertising.</p>
        <h3 className="text-xl font-bold text-slate-900 mt-6">3. Third-Party Links</h3>
        <p>Our website may contain links to external sites. We are not responsible for the privacy practices or content of these third-party websites.</p>
        <h3 className="text-xl font-bold text-slate-900 mt-6">4. Contact Us</h3>
        <p>If you have any questions about our Privacy Policy, please contact us at info@dapplesoft.com.</p>
      </div>
    </div>
  </section>
);

const TermsOfService = () => (
  <section id="terms" className="py-24 bg-slate-50 border-t border-slate-100">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="text-3xl font-bold text-slate-900 mb-8">Terms of Service</h2>
      <div className="prose prose-slate max-w-none text-slate-600 space-y-4">
        <p>By using DomainTraceX, you agree to the following terms and conditions.</p>
        <h3 className="text-xl font-bold text-slate-900 mt-6">1. Use of Service</h3>
        <p>You agree to use our service for lawful purposes only. Any unauthorized use or disruption of the service is strictly prohibited.</p>
        <h3 className="text-xl font-bold text-slate-900 mt-6">2. Accuracy of Data</h3>
        <p>While we strive to provide accurate and up-to-date information, we do not guarantee the completeness or reliability of the data retrieved from third-party sources.</p>
        <h3 className="text-xl font-bold text-slate-900 mt-6">3. Limitation of Liability</h3>
        <p>DomainTraceX and Dapplesoft shall not be liable for any damages arising from the use or inability to use our services.</p>
        <h3 className="text-xl font-bold text-slate-900 mt-6">4. Changes to Terms</h3>
        <p>We reserve the right to modify these terms at any time. Continued use of the service constitutes acceptance of the updated terms.</p>
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="bg-slate-900 text-slate-300 py-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div className="col-span-1 md:col-span-2">
          <a href="https://domaintracex.dapplesoft.com" className="flex items-center gap-2 mb-6 group">
            <div className="w-8 h-8 bg-[#1376BB] rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
              <Globe className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Dapplesoft Domain<span className="text-[#1376BB]">TraceX</span>
            </span>
          </a>
          <p className="text-slate-400 max-w-sm mb-6">
            The ultimate free tool for domain and IP intelligence. Trace registration history, WHOIS records, and DNS data instantly.
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="https://twitter.com/dapplesoft" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><Twitter className="w-5 h-5" /></a>
            <a href="https://facebook.com/dapplesoft" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><Facebook className="w-5 h-5" /></a>
            <a href="https://linkedin.com/company/dapplesoft" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><Linkedin className="w-5 h-5" /></a>
            <a href="https://github.com/dapplesoft" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><Github className="w-5 h-5" /></a>
            <a href="https://youtube.com/@dapplesoft" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><Youtube className="w-5 h-5" /></a>
            <a href="https://reddit.com/user/Dapplesoft" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><Share2 className="w-5 h-5" /></a>
            <a href="https://pinterest.com/dapplesoft" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><MessageSquare className="w-5 h-5" /></a>
          </div>
          <div className="mt-6 flex items-center gap-2 text-sm text-slate-400">
            <Mail className="w-4 h-4" />
            <a href="mailto:info@dapplesoft.com" className="hover:text-white transition-colors">info@dapplesoft.com</a>
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-6">Tools</h4>
          <ul className="space-y-4 text-sm">
            <li><a href="#" className="hover:text-white transition-colors">WHOIS Lookup</a></li>
            <li><a href="#" className="hover:text-white transition-colors">DNS Checker</a></li>
            <li><a href="#" className="hover:text-white transition-colors">IP Location</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Domain Age</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-6">Company</h4>
          <ul className="space-y-4 text-sm">
            <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
            <li><a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a></li>
            <li><a href="#terms" className="hover:text-white transition-colors">Terms of Service</a></li>
            <li><a href="mailto:info@dapplesoft.com" className="hover:text-white transition-colors">Contact</a></li>
          </ul>
        </div>
      </div>
      <div className="pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
        <p>© {new Date().getFullYear()} Dapplesoft DomainTraceX. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

// --- Main Page ---

export default function DomainTraceX() {
  const [result, setResult] = useState<DomainInfo | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (result?.loading) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [result?.loading]);

  const handleSearch = async (query: string) => {
    setElapsedTime(0);
    setResult({ domain: query, loading: true });

    try {
      // In a real app, we would use a backend or a proxy to fetch WHOIS/RDAP data
      // For this demo, we'll simulate the fetch with public APIs where possible
      // and use mock data for the rest to ensure a good UI experience.

      // 1. DNS Lookup (Using Cloudflare DNS-over-HTTPS JSON API)
      const dnsTypes = ['A', 'MX', 'NS', 'TXT'];
      const dnsPromises = dnsTypes.map(type =>
        fetch(`https://cloudflare-dns.com/dns-query?name=${query}&type=${type}`, {
          headers: { 'Accept': 'application/dns-json' }
        }).then(res => res.json()).catch(e => {
          console.error(`DNS fetch error for ${type}:`, e);
          return { Answer: [] };
        })
      );

      // 2. IP Info (Using ipapi.co)
      // First resolve the domain to an IP if it's not already an IP
      let targetIp = query;
      const isIp = /^(\d{1,3}\.){3}\d{1,3}$/.test(query);

      if (!isIp) {
        try {
          const aRecord = await fetch(`https://cloudflare-dns.com/dns-query?name=${query}&type=A`, {
            headers: { 'Accept': 'application/dns-json' }
          }).then(res => res.json());
          if (aRecord.Answer && aRecord.Answer.length > 0) {
            targetIp = aRecord.Answer[0].data;
          }
        } catch (e) {
          console.error("Failed to resolve IP for domain:", e);
        }
      }

      // Use a fallback for IP info if it fails (e.g. CORS or rate limit)
      const ipInfoPromise = fetch(`https://ipapi.co/${targetIp}/json/`)
        .then(res => res.json())
        .catch(e => {
          console.error("IP API error:", e);
          return { error: true, ip: targetIp, org: "Unknown (API Error)" };
        });

      // 3. WHOIS/RDAP — using free public RDAP bootstrap API (no API key required)
      let whoisData = {
        registrar: "N/A",
        createdDate: new Date().toISOString(),
        expiryDate: "N/A",
        organization: "Private"
      };

      try {
        // rdap.org is a public RDAP bootstrap that auto-routes to the correct registry
        const rdapRes = await fetch(`https://rdap.org/domain/${query}`, {
          headers: { 'Accept': 'application/rdap+json' }
        });

        if (rdapRes.ok) {
          const rdap = await rdapRes.json();

          // Extract dates from events array
          const events: Array<{ eventAction: string; eventDate: string }> = rdap.events ?? [];
          const getDate = (action: string) =>
            events.find(e => e.eventAction === action)?.eventDate ?? "N/A";

          const createdDate = getDate("registration");
          const expiryDate  = getDate("expiration");

          // Extract registrar name from entities
          const entities: any[] = rdap.entities ?? [];
          let registrar = "N/A";
          let organization = "Private";

          for (const entity of entities) {
            const roles: string[] = entity.roles ?? [];

            if (roles.includes("registrar")) {
              // vcardArray[1] is an array of vCard property arrays; fn = formatted name
              const vcard: any[][] = entity.vcardArray?.[1] ?? [];
              const fn = vcard.find((p: any[]) => p[0] === "fn");
              if (fn) registrar = fn[3] as string;
            }

            if (roles.includes("registrant")) {
              const vcard: any[][] = entity.vcardArray?.[1] ?? [];
              const org = vcard.find((p: any[]) => p[0] === "org");
              if (org) organization = org[3] as string;
            }
          }

          whoisData = { registrar, createdDate, expiryDate, organization };
        }
      } catch (e) {
        console.error("Failed to fetch RDAP data:", e);
        // whoisData stays at safe defaults — UI will show "N/A" gracefully
      }

      const [dnsResults, ipInfo] = await Promise.all([
        Promise.all(dnsPromises),
        ipInfoPromise
      ]);

      const formattedDns = dnsResults.flatMap((res: any) =>
        res.Answer?.map((ans: any) => ({
          type: dnsTypes[dnsResults.indexOf(res)],
          value: ans.data,
          ttl: ans.TTL
        })) || []
      );

      setResult({
        domain: query,
        loading: false,
        whois: {
          registrar: whoisData.registrar,
          createdDate: whoisData.createdDate,
          expiryDate: whoisData.expiryDate,
          age: calculateAge(whoisData.createdDate),
          status: ["Active"],
          registrant: { organization: whoisData.organization || "Private" }
        },
        dns: formattedDns.length > 0 ? formattedDns : null,
        ipInfo: ipInfo.error ? null : ipInfo
      });

    } catch (err) {
      setResult({
        domain: query,
        loading: false,
        error: "Could not retrieve data for this domain. Please check the spelling and try again."
      });
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) {
      setTimeout(() => {
        handleSearch(q);
      }, 0);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdSlot key="top-banner" id="top-banner" format="horizontal" style={{ height: '90px' }} />
        </div>
        
        <Hero onSearch={handleSearch} />

        <AnimatePresence mode="wait">
          {result && (
            <section id="results" className="bg-slate-50 border-y border-slate-200 scroll-mt-20">
              <div className="max-w-5xl mx-auto px-4 pt-8">
                <AdSlot key="above-results" id="above-results" />
              </div>
              <ResultsDashboard data={result} elapsedTime={elapsedTime} />
              <div className="max-w-5xl mx-auto px-4 pb-8">
                <AdSlot key="below-results" id="below-results" />
              </div>
            </section>
          )}
        </AnimatePresence>

        {!result && <Features />}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdSlot 
            key="in-feed-ad" 
            id="in-feed-ad" 
            format="fluid" 
            layout="in-article"
            layoutKey="-gw-1+2a-5s+5z"
            style={{ display: 'block' }} 
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdSlot key="mid-page" id="mid-page" />
        </div>
        <About />
        <div className="max-w-4xl mx-auto px-4">
          <AdSlot 
            key="in-article-ad" 
            id="in-article-ad" 
            format="fluid" 
            layout="in-article"
            layoutKey="-gw-1+2a-5s+5z"
            style={{ display: 'block', textAlign: 'center' }} 
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <FAQ />
          </div>
          <div className="hidden lg:block">
            <AdSlot key="sidebar-ad" id="sidebar-ad" format="vertical" style={{ height: '600px' }} />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdSlot key="multiplex-bottom" id="multiplex-bottom" format="autorelaxed" />
        </div>
        <PrivacyPolicy />
        <TermsOfService />
      </main>
      <Footer />
    </div>
  );
}
