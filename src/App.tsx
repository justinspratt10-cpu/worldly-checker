/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { 
  TreePine, 
  Droplets, 
  Dog, 
  Activity, 
  ChevronRight, 
  AlertCircle,
  Globe,
  Settings,
  User,
  ExternalLink,
  BrainCircuit,
  Info,
  X
} from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import AuthPanel from './components/AuthPanel';
import WorldMap from './components/WorldMap';
import Contributions from './components/Contributions';

// --- Constants & Types ---

const ECO_DATA = {
  trees: {
    title: "Global Forest Coverage",
    headingValue: "3.04 Trillion",
    subtitle: "Estimated global tree count remaining",
    trendText: "-15.3B annual loss",
    color: "#52B788",
    icon: TreePine,
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=2000",
    description: "Primary terrestrial lung. Tracking high-resolution satellite data from the last 24 hours.",
    stats: [
      { label: "CO2 Sequestration", value: "2.6B Tons/yr" },
      { label: "Density", value: "82%" },
    ],
    history: [
      { year: '2015', value: 4120 }, { year: '2016', value: 4105 }, { year: '2017', value: 4090 },
      { year: '2018', value: 4072 }, { year: '2019', value: 4055 }, { year: '2020', value: 4040 },
      { year: '2021', value: 4015 }, { year: '2022', value: 3980 }, { year: '2023', value: 3950 },
      { year: '2024', value: 3904 },
    ]
  },
  water: {
    title: "Fresh Water Reserves",
    headingValue: "0.48%",
    subtitle: "Accessible Fresh Water Remaining",
    trendText: "CRITICAL RESERVES",
    color: "#48CAE4",
    icon: Droplets,
    image: "https://images.unsplash.com/photo-1518091043644-c1d445eb685b?auto=format&fit=crop&q=80&w=2000",
    description: "Lentic & Lotic Reserves. Monitoring glacial melt and aquifer depletion rates.",
    stats: [
      { label: "Groundwater", value: "-2.4%/yr" },
      { label: "Melt Rate", value: "320GT/yr" },
    ],
    history: [
      { year: '2015', value: 38200 }, { year: '2016', value: 37900 }, { year: '2017', value: 37500 },
      { year: '2018', value: 37100 }, { year: '2019', value: 36800 }, { year: '2020', value: 36400 },
      { year: '2021', value: 36000 }, { year: '2022', value: 35700 }, { year: '2023', value: 35400 },
      { year: '2024', value: 35102 },
    ]
  },
  wildlife: {
    title: "Wildlife Populations",
    headingValue: "69%",
    subtitle: "Average decline in monitored populations",
    trendText: "BIODIVERSITY INDEX",
    color: "#FF9F1C",
    icon: Dog,
    image: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&q=80&w=2000",
    description: "Invertebrate and vertebrate species density across primary biomes.",
    stats: [
      { label: "Mammals", value: "-41%" },
      { label: "Amphibians", value: "-84%" },
    ],
    history: [
      { year: '2015', value: 82 }, { year: '2016', value: 80 }, { year: '2017', value: 78 },
      { year: '2018', value: 76 }, { year: '2019', value: 74 }, { year: '2020', value: 72 },
      { year: '2021', value: 71 }, { year: '2022', value: 70 }, { year: '2023', value: 69 },
      { year: '2024', value: 68 },
    ]
  }
};

// --- Components ---

const StatCard = ({ label, value, color }: { label: string, value: string, color: string }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true }}
    className="border border-white/10 p-5 flex flex-col justify-between"
  >
    <h4 className="telemetry-label text-muted mb-4">{label}</h4>
    <p className="text-3xl font-serif" style={{ color }}>{value}</p>
  </motion.div>
);

const EcologicalSection = ({ type, data }: { type: string, data: any }) => {
  return (
    <section id={type} className="grid grid-cols-1 lg:grid-cols-12 gap-px bg-white/10 border-t border-white/10">
      <div className="lg:col-span-7 bg-[#0f1715] p-12 flex flex-col justify-between relative overflow-hidden min-h-[600px]">
        <div className="absolute inset-0 bg-cover bg-center opacity-10 grayscale mix-blend-overlay pointer-events-none" style={{ backgroundImage: `url(${data.image})` }} />
        <div className="relative z-10">
          <span className="telemetry-label block mb-6 px-3 py-1 bg-white/5 border border-white/10 w-fit rounded" style={{ color: data.color }}>
            {data.trendText}
          </span>
          <h2 className="text-8xl md:text-9xl font-serif italic mb-8 leading-none tracking-tighter">
            {data.headingValue}
          </h2>
          <p className="text-lg font-light text-muted uppercase tracking-tight max-w-md">
            {data.subtitle}
          </p>
        </div>
        
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
           {data.stats.map((s: any, i: number) => (
             <div key={i} className="p-4 bg-black/40 border border-white/5 backdrop-blur-sm">
                <div className="telemetry-label text-white/40 mb-1">{s.label}</div>
                <div className="text-2xl font-mono" style={{ color: data.color }}>{s.value}</div>
             </div>
           ))}
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col bg-background">
        <div className="flex-1 p-12 border-b border-white/10">
          <div className="flex justify-between items-center mb-8">
            <h3 className="telemetry-label text-muted">{data.title}</h3>
            <data.icon size={18} style={{ color: data.color }} />
          </div>
          <p className="text-muted text-sm leading-relaxed mb-12">
            {data.description} Our telemetry shows a sustained decline across all major indices. Analysis indicates critical thresholds approaching in several sectors.
          </p>
          <div className="h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.history}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis hide />
                <YAxis hide />
                <Area type="monotone" dataKey="value" stroke={data.color} fill={data.color} fillOpacity={0.1} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="p-8 detail-text">
          Targeted mapping via Sentinel-2 high resolution imagery. Updates synchronized every 24 hours via polar orbiting relay networks.
        </div>
      </div>
    </section>
  );
};

export default function App() {
  const [report, setReport] = useState<string | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  const generateAIReport = async () => {
    setIsLoadingReport(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "You are a lead planetary scientist. Provide a concise, professional report on the current state of Earth's critical life support systems. Format with markdown.",
      });
      setReport(response.text || "Report generation failed.");
    } catch (error) {
       setReport("Failed to load report.");
    } finally {
      setIsLoadingReport(false);
    }
  };

  return (
    <div className="min-h-screen bg-background border-x border-white/10 max-w-[1600px] mx-auto overflow-x-hidden">
      {/* Header */}
      <nav className="flex justify-between items-center px-10 py-8 border-b border-white/10 sticky top-0 bg-background/80 backdrop-blur-xl z-50">
        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 bg-[#2D6A4F] rounded-full animate-pulse" />
          <span className="font-bold tracking-[0.3em] text-xs uppercase">Vital Earth // Intelligence</span>
        </div>
        <div className="hidden lg:flex space-x-10 telemetry-label text-muted">
          {['Dashboard', 'Trees', 'Water', 'Wildlife'].map(item => (
            <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-white transition-colors">
              {item}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={generateAIReport}
            className="px-6 py-2 border border-white/20 text-[10px] uppercase tracking-widest hover:bg-white hover:text-black transition-all"
          >
            {isLoadingReport ? 'Processing...' : 'A.I. Intelligence'}
          </button>
          <AuthPanel />
        </div>
      </nav>

      {/* Hero Section */}
      <header className="p-10 lg:p-20 border-b border-white/10 relative overflow-hidden">
        <div className="max-w-4xl relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="telemetry-label text-accent mb-6 block">Planetary Monitoring Protocol v4.2</span>
            <h1 className="text-8xl md:text-[10rem] font-serif italic leading-[0.85] tracking-tighter mb-12">
              Earth <br /> <span className="text-muted">Lifecycle.</span>
            </h1>
            <p className="text-xl md:text-2xl font-light text-muted uppercase tracking-tight max-w-2xl">
              Tracking the physical transformation of our global biosystems through satellite telemetry and high-density geospatial analysis.
            </p>
          </motion.div>
        </div>
        
        <div className="absolute top-1/2 right-0 -translate-y-1/2 opacity-20 pointer-events-none">
          <Globe size={600} strokeWidth={0.5} className="text-white" />
        </div>
      </header>

      {/* Stats Ticker / Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 bg-white/10 gap-px">
        <StatCard label="Biosphere Health" value="42.8%" color="#52B788" />
        <StatCard label="Remaining Forests" value="3.04T" color="#2D6A4F" />
        <StatCard label="Potable Water" value="0.48%" color="#48CAE4" />
        <StatCard label="Species Trend" value="-69%" color="#FF9F1C" />
      </div>

      <AnimatePresence>
        {report && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-10 bg-white text-black font-serif italic"
          >
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-3xl">Planetary Narrative</h2>
              <button onClick={() => setReport(null)} className="p-2 hover:bg-black/5 rounded-full"><X size={20} /></button>
            </div>
            <div className="prose max-w-none prose-p:text-black prose-headings:text-black">
              <ReactMarkdown>{report}</ReactMarkdown>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Map Feed */}
      <section className="border-t border-white/10 relative" id="geospatial">
         <div className="absolute top-8 left-8 z-10 pointer-events-none">
            <span className="telemetry-label text-[#52B788] mb-4 block">Orbital Satellite View</span>
            <h2 className="text-4xl md:text-5xl font-serif italic text-white tracking-tighter">Geospatial Analysis</h2>
         </div>
         <WorldMap onSelectCountry={setSelectedCountry} />
      </section>

      <AnimatePresence>
         {selectedCountry && (
             <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: 20 }}
               className="p-8 bg-[#1f2937] border-y border-white/10"
             >
                <div className="flex justify-between items-start mb-6">
                   <div>
                     <span className="telemetry-label text-muted">Isolated Sector</span>
                     <h3 className="text-3xl font-serif text-white">{selectedCountry}</h3>
                   </div>
                   <button onClick={() => setSelectedCountry(null)} className="text-white hover:opacity-50"><X size={20} /></button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-6">
                    <div className="relative aspect-video bg-black overflow-hidden border border-white/10 group">
                       <img src={`https://images.unsplash.com/photo-1542202685-61cbf5f36e4f?auto=format&fit=crop&q=80&w=800`} alt={selectedCountry} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-700" referrerPolicy="no-referrer" />
                       <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                         <div className="telemetry-label text-white bg-black/60 px-3 py-1 backdrop-blur">LIVE CABLE / 04</div>
                       </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col justify-center gap-2 p-6 border border-white/10 bg-[#0A0C0B]">
                           <span className="telemetry-label text-[#52B788]">Arboreal Canopy</span>
                           <span className="font-mono text-white text-3xl">{(Math.random() * 50 + 10).toFixed(1)}M Ha</span>
                           <span className="text-[10px] uppercase text-red-400">-{(Math.random() * 2).toFixed(2)}% YOY</span>
                        </div>
                        <div className="flex flex-col justify-center gap-2 p-6 border border-white/10 bg-[#0A0C0B]">
                           <span className="telemetry-label text-[#48CAE4]">Fresh Water</span>
                           <span className="font-mono text-white text-3xl">{(Math.random() * 80 + 5).toFixed(1)}% Cap</span>
                           <span className="text-[10px] uppercase text-red-400">Stress Detected</span>
                        </div>
                        <div className="flex flex-col justify-center gap-2 p-6 border border-white/10 bg-[#0A0C0B] sm:col-span-2">
                           <span className="telemetry-label text-[#FF9F1C]">Endemic Species</span>
                           <span className="font-mono text-white text-3xl">{Math.floor(Math.random() * 1000 + 100)}</span>
                           <span className="text-[10px] uppercase text-red-400">-{(Math.random() * 5).toFixed(1)}% Pop Index</span>
                        </div>
                    </div>
                </div>
             </motion.div>
         )}
      </AnimatePresence>

      <EcologicalSection type="trees" data={ECO_DATA.trees} />
      <EcologicalSection type="water" data={ECO_DATA.water} />
      <EcologicalSection type="wildlife" data={ECO_DATA.wildlife} />

      <Contributions />

      {/* Footer Ticker */}
      <footer className="fixed bottom-0 left-0 right-0 h-10 bg-white text-black flex items-center overflow-hidden z-[60]">
        <div className="whitespace-nowrap flex items-center space-x-12 px-6 animate-ticker font-mono text-[9px] font-bold uppercase tracking-tighter">
          <span>// LIVE FEED: DEFORESTATION DETECTED IN RONDONIA, BRAZIL [09:42 UTC]</span>
          <span className="text-[#2D6A4F]">• POPULATION RECOVERY: AFRICAN ELEPHANT HERD COUNT +4% IN AMBOSELI</span>
          <span>// WATER SCARCITY WARNING: CAPE TOWN RESERVOIR 2 @ 18.2%</span>
          <span className="text-[#2D6A4F]">• CORAL REPLANTING SUCCESS: GREAT BARRIER REEF SECTOR B-12</span>
          <span>// ARCTIC SEA ICE MINIMUM: 3.4M SQ KM</span>
          <span>// LIVE FEED: DEFORESTATION DETECTED IN RONDONIA, BRAZIL [09:42 UTC]</span>
        </div>
      </footer>

      <div className="pb-32" />
    </div>
  );
}


