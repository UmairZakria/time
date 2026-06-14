"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import USAMapWithLabels from "../../components/USAMapWithLabels";
import { ArrowLeft, Printer, Download, Sparkles, HelpCircle } from "lucide-react";

const timeZoneColors: Record<string, string> = {
  EST: "#00cec9", // Eastern
  CST: "#ffeaa7", // Central
  MST: "#ff7675", // Mountain
  PST: "#0984e3", // Pacific
  AKST: "#a29bfe", // Alaska
  HST: "#fd79a8", // Hawaii
  AST: "#e17055", // Atlantic
};

const zoneNames: Record<string, string> = {
  EST: "Eastern Time Zone (EST/EDT)",
  CST: "Central Time Zone (CST/CDT)",
  MST: "Mountain Time Zone (MST/MDT)",
  PST: "Pacific Time Zone (PST/PDT)",
  AKST: "Alaska Time Zone (AKST/AKDT)",
  HST: "Hawaii-Aleutian Time Zone (HST)",
  AST: "Atlantic Time Zone (AST)",
};

const stateTimeZones: Record<string, string> = {
  WA: "PST", OR: "PST", CA: "PST", NV: "PST",
  ID: "MST", MT: "MST", WY: "MST", UT: "MST", CO: "MST", AZ: "MST", NM: "MST",
  ND: "CST", SD: "CST", NE: "CST", KS: "CST", OK: "CST", TX: "CST", MN: "CST", IA: "CST", MO: "CST", AR: "CST", LA: "CST", WI: "CST", IL: "CST", KY: "CST", TN: "CST", MS: "CST", AL: "CST",
  MI: "EST", IN: "EST", OH: "EST", PA: "EST", NY: "EST", VT: "EST", NH: "EST", ME: "EST", MA: "EST", CT: "EST", RI: "EST", NJ: "EST", DE: "EST", MD: "EST", DC: "EST", VA: "EST", WV: "EST", NC: "EST", SC: "EST", GA: "EST", FL: "EST",
  AK: "AKST",
  HI: "HST",
  PR: "AST"
};

export default function PrintableMapPage() {
  const [mounted, setMounted] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Customize coloring depending on print mode preference
  const mapCustomizer = () => {
    const custom: Record<string, { fill: string }> = {};
    Object.entries(stateTimeZones).forEach(([abbr, zone]) => {
      let color = timeZoneColors[zone];
      if (highContrast) {
        // High contrast grey/black borders for standard office printers
        const hcColors: Record<string, string> = {
          EST: "#333333",
          CST: "#666666",
          MST: "#999999",
          PST: "#cccccc",
          AKST: "#dddddd",
          HST: "#eeeeee",
          AST: "#111111",
        };
        color = hcColors[zone] || "#999999";
      }
      custom[abbr] = { fill: color };
    });
    return custom;
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <main className="min-h-screen bg-[#060814] text-white flex flex-col font-sans relative overflow-hidden select-none">
      
      {/* Background glow */}
      <div className="absolute -top-[20%] -left-[20%] w-[60vw] h-[60vw] bg-[#00CEC9]/5 rounded-full blur-[120px] pointer-events-none no-print" />
      <div className="absolute -bottom-[20%] -right-[20%] w-[60vw] h-[60vw] bg-[#2EAFFF]/5 rounded-full blur-[120px] pointer-events-none no-print" />

      {/* Navbar (hidden during print) */}
      <nav className="w-full px-6 md:px-12 py-6 border-b border-white/5 relative z-10 flex items-center justify-between no-print">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#00CEC9] hover:text-white transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex gap-4">
          <button 
            onClick={() => setHighContrast(!highContrast)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer border ${
              highContrast 
                ? "bg-white text-black border-white" 
                : "bg-white/5 text-gray-400 border-white/5"
            }`}
          >
            Printer Friendly: {highContrast ? "ON" : "OFF"}
          </button>
          <button 
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#2EAFFF] hover:bg-[#2EAFFF]/80 rounded-xl text-xs font-semibold uppercase tracking-widest text-black transition-colors cursor-pointer"
          >
            <Printer className="size-3.5" />
            <span>Print Map</span>
          </button>
        </div>
      </nav>

      {/* Printable Wrapper */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 flex flex-col gap-8 relative z-10 justify-center printable-content">
        
        {/* Header (styled for both screen & print) */}
        <div className="text-center lg:text-left">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#00CEC9] font-poppins flex items-center justify-center lg:justify-start gap-1.5 no-print">
            <Sparkles className="size-3" />
            Printable Vector Resources
          </span>
          <h1 className="text-3xl font-bold font-comfortaa mt-1 print-title">U.S. Time Zone Map</h1>
          <p className="text-gray-400 text-xs mt-1 print-subtitle">High-resolution vector map detailing timezone boundaries across the United States.</p>
        </div>

        {/* Map Container */}
        <div className="glass-card rounded-3xl p-8 border border-white/5 flex items-center justify-center relative shadow-2xl bg-zinc-950/60 print-map-box">
          {mounted ? (
            <div className="w-[90vw] lg:w-[60vw] select-none interactive-usa-map">
              <USAMapWithLabels customize={mapCustomizer()} highContrast={highContrast} />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 no-print">
              <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              <span className="text-xs text-gray-400 font-poppins">Loading printable resources...</span>
            </div>
          )}
        </div>

        {/* Legend Panel (rendered on print out as well) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start mt-2 print-legend-box">
          <div className="glass-card rounded-2xl p-6 border border-white/5 flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 print-section-title">Color Guide</h3>
            <div className="grid grid-cols-2 gap-3 text-xs font-poppins">
              {Object.entries(zoneNames).map(([abbr, name]) => (
                <div key={abbr} className="flex items-center gap-2">
                  <span 
                    className="w-3.5 h-3.5 rounded border border-white/10 flex-shrink-0" 
                    style={{ backgroundColor: highContrast ? (
                      abbr === "EST" ? "#333" : abbr === "CST" ? "#666" : abbr === "MST" ? "#999" : abbr === "PST" ? "#ccc" : abbr === "AKST" ? "#ddd" : abbr === "HST" ? "#eee" : "#111"
                    ) : timeZoneColors[abbr] }}
                  />
                  <span className="text-gray-300 print-text">{name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Guide instructions */}
          <div className="glass-card rounded-2xl p-6 border border-white/5 text-xs text-gray-400 leading-relaxed font-poppins no-print">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-gray-300 mb-2">
              <HelpCircle className="size-4 text-sky-400" />
              <span>Print Instructions</span>
            </div>
            Toggle "Printer Friendly" to convert the map into a greyscale high-contrast layout suitable for monochrome laser printers, then click "Print Map" or use Ctrl+P / Cmd+P to open the system dialog.
          </div>
        </div>

      </div>

      {/* Styled print rules */}
      <style jsx global>{`
        .interactive-usa-map svg {
          width: 100% !important;
          height: auto !important;
        }
        .interactive-usa-map path {
          stroke: #161a23 !important;
          stroke-width: 1.5px !important;
        }
        
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
          }
          main {
            background: #ffffff !important;
            color: #000000 !important;
            min-h-screen: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .printable-content {
            max-width: 100% !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 20px !important;
          }
          .print-title {
            color: #000000 !important;
            font-size: 24pt !important;
            text-align: center !important;
          }
          .print-subtitle {
            color: #444444 !important;
            text-align: center !important;
          }
          .print-map-box {
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin-top: 20px !important;
          }
          .interactive-usa-map path {
            stroke: #000000 !important;
            stroke-width: 1px !important;
          }
          .print-legend-box {
            grid-template-cols: 1fr !important;
            margin-top: 30px !important;
          }
          .print-legend-box .glass-card {
            background: transparent !important;
            border: 1px solid #cccccc !important;
            padding: 15px !important;
            color: #000000 !important;
          }
          .print-section-title {
            color: #000000 !important;
          }
          .print-text {
            color: #000000 !important;
          }
        }
      `}</style>
    </main>
  );
}
