import React, { useState, useMemo } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft } from 'lucide-react';

const WORLD_GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// Highcharts topography collection provides stable topojson for countries
const REGION_MAPS: Record<string, { url: string, topoKey?: string, center: [number, number], scale: number }> = {
  "United States of America": {
    url: "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json",
    center: [-96, 38],
    scale: 400
  },
  "China": {
    url: "https://code.highcharts.com/mapdata/countries/cn/cn-all.topo.json",
    center: [104, 36],
    scale: 500
  },
  "Russia": {
    url: "https://code.highcharts.com/mapdata/countries/ru/ru-all.topo.json",
    center: [100, 65],
    scale: 250
  }
};

export default function WorldMap({ onSelectCountry }: { onSelectCountry: (countryName: string) => void }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [activeRegion, setActiveRegion] = useState<string | null>(null);

  const currentMap = activeRegion ? REGION_MAPS[activeRegion] : null;

  return (
    <div className="w-full h-[500px] md:h-[600px] relative overflow-hidden bg-[#0A0C0B]">
      
      <AnimatePresence>
         {activeRegion && (
            <motion.button 
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               onClick={() => { setActiveRegion(null); onSelectCountry(''); }}
               className="absolute top-6 left-6 z-20 px-4 py-2 bg-black/80 backdrop-blur border border-white/20 text-white text-xs font-mono uppercase tracking-widest flex items-center gap-2 hover:bg-white/10 transition-colors"
            >
               <ArrowLeft size={14} /> Back to Global View
            </motion.button>
         )}
      </AnimatePresence>

      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          scale: currentMap?.scale || 130,
        }}
        className="w-full h-full opacity-60"
      >
        <ZoomableGroup 
          zoom={1} 
          center={currentMap?.center || [0, 20]} 
          minZoom={1} 
          maxZoom={8}
        >
          <Geographies geography={currentMap?.url || WORLD_GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                // Highcharts stores names in geo.properties.name or geo.properties["hc-a2"], etc.
                // us-atlas uses geo.properties.name
                const name = geo.properties.name || geo.properties["hc-key"] || geo.id;
                const isHovered = hovered === name;
                
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onMouseEnter={() => setHovered(name)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => {
                        console.log("Clicked:", name, geo.properties);
                        onSelectCountry(name);
                         
                        // If clicking a country on the world map that has a detailed map available
                        if (!activeRegion && REGION_MAPS[name]) {
                           setActiveRegion(name);
                        }
                    }}
                    style={{
                      default: {
                        fill: "#1f2937",
                        stroke: "#374151",
                        strokeWidth: 0.5,
                        outline: "none",
                      },
                      hover: {
                        fill: "#52B788",
                        stroke: "#E0E2DF",
                        strokeWidth: 1,
                        outline: "none",
                        cursor: "pointer"
                      },
                      pressed: {
                        fill: "#2D6A4F",
                        outline: "none",
                      },
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
      
      {hovered && (
        <div className={`absolute bottom-6 left-6 pointer-events-none bg-black/80 backdrop-blur border border-white/20 p-4 min-w-[200px] transition-opacity ${activeRegion ? 'opacity-100' : 'opacity-100'}`}>
           <div className="text-[10px] uppercase font-mono tracking-widest text-[#52B788] mb-1">
             {activeRegion ? 'Sub-Region Targeting' : 'Region Targeting'}
           </div>
           <div className="font-serif text-2xl text-white">{hovered}</div>
           
           {!activeRegion && REGION_MAPS[hovered] && (
               <div className="text-[10px] font-mono text-[#48CAE4] mt-2 uppercase tracking-wide">
                 Click to expand internal territories
               </div>
           )}
        </div>
      )}
    </div>
  );
}
