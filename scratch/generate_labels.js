const dataFn = require("../node_modules/react-usa-map/dist/data/usa-map-dimensions.js").default;
const statesData = dataFn();
const fs = require("fs");

function parsePathCentroid(pathStr) {
  const tokens = pathStr.split(/(?=[A-Za-z])/);
  let curX = 0;
  let curY = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  function updateBounds(x, y) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  tokens.forEach(token => {
    const cmd = token[0];
    const args = token.slice(1).trim().split(/[\s,]+/).map(Number).filter(n => !isNaN(n));
    if (args.length === 0) return;

    if (cmd === "M") {
      curX = args[0];
      curY = args[1];
      updateBounds(curX, curY);
      for (let i = 2; i < args.length; i += 2) {
        curX = args[i];
        curY = args[i+1];
        updateBounds(curX, curY);
      }
    } else if (cmd === "m") {
      curX += args[0];
      curY += args[1];
      updateBounds(curX, curY);
      for (let i = 2; i < args.length; i += 2) {
        curX += args[i];
        curY += args[i+1];
        updateBounds(curX, curY);
      }
    } else if (cmd === "L") {
      for (let i = 0; i < args.length; i += 2) {
        curX = args[i];
        curY = args[i+1];
        updateBounds(curX, curY);
      }
    } else if (cmd === "l") {
      for (let i = 0; i < args.length; i += 2) {
        curX += args[i];
        curY += args[i+1];
        updateBounds(curX, curY);
      }
    } else if (cmd === "H") {
      args.forEach(x => {
        curX = x;
        updateBounds(curX, curY);
      });
    } else if (cmd === "h") {
      args.forEach(dx => {
        curX += dx;
        updateBounds(curX, curY);
      });
    } else if (cmd === "V") {
      args.forEach(y => {
        curY = y;
        updateBounds(curX, curY);
      });
    } else if (cmd === "v") {
      args.forEach(dy => {
        curY += dy;
        updateBounds(curX, curY);
      });
    } else if (cmd === "c") {
      for (let i = 0; i < args.length; i += 6) {
        curX += args[i+4];
        curY += args[i+5];
        updateBounds(curX, curY);
      }
    } else if (cmd === "C") {
      for (let i = 0; i < args.length; i += 6) {
        curX = args[i+4];
        curY = args[i+5];
        updateBounds(curX, curY);
      }
    }
  });

  return {
    centerX: Math.round((minX + maxX) / 2),
    centerY: Math.round((minY + maxY) / 2)
  };
}

const centroids = {};
Object.keys(statesData).forEach(abbr => {
  centroids[abbr] = parsePathCentroid(statesData[abbr].dimensions);
});

// Force specific small east coast states to pointer lines to prevent overlaps
const pointerStates = {
  "VT": { labelX: 830, labelY: 85, align: "end" },
  "NH": { labelX: 925, labelY: 110, align: "start" },
  "MA": { labelX: 925, labelY: 140, align: "start" },
  "RI": { labelX: 925, labelY: 170, align: "start" },
  "CT": { labelX: 925, labelY: 200, align: "start" },
  "NJ": { labelX: 925, labelY: 230, align: "start" },
  "DE": { labelX: 925, labelY: 260, align: "start" },
  "MD": { labelX: 925, labelY: 290, align: "start" },
  "DC": { labelX: 925, labelY: 320, align: "start" }
};

// Custom centers for states that have weird centroids (e.g. Michigan peninsula, Florida tail, etc.)
const customCenters = {
  "MI": { centerX: 685, centerY: 155 }, // lower peninsula center
  "FL": { centerX: 760, centerY: 515 }, // mainland center
  "LA": { centerX: 566, centerY: 456 },
  "HI": { centerX: 330, centerY: 555 }
};

const labels = [];
Object.keys(statesData).forEach(abbr => {
  const name = statesData[abbr].name;
  let cx = centroids[abbr].centerX;
  let cy = centroids[abbr].centerY;

  if (customCenters[abbr]) {
    cx = customCenters[abbr].centerX;
    cy = customCenters[abbr].centerY;
  }

  if (pointerStates[abbr]) {
    const ptr = pointerStates[abbr];
    labels.push({
      abbr,
      name,
      x: ptr.labelX,
      y: ptr.labelY,
      align: ptr.align,
      line: { x1: ptr.labelX + (ptr.align === "start" ? -5 : 5), y1: ptr.labelY - 3, x2: cx, y2: cy }
    });
  } else {
    labels.push({
      abbr,
      name,
      x: cx,
      y: cy,
      align: "middle"
    });
  }
});

// Write component file
const codeContent = `"use client";

import { useEffect, useRef } from "react";
import USAMap from "react-usa-map";

interface USAMapWithLabelsProps {
  onClick?: (e: React.MouseEvent<SVGPathElement>) => void;
  customize?: Record<string, { fill: string }>;
  highContrast?: boolean;
}

interface StateLabel {
  abbr: string;
  name: string;
  x: number;
  y: number;
  line?: { x1: number; y1: number; x2: number; y2: number };
  align?: "start" | "middle" | "end";
}

const stateLabels: StateLabel[] = ${JSON.stringify(labels, null, 2)};

export default function USAMapWithLabels({ onClick, customize, highContrast = false }: USAMapWithLabelsProps) {
  return (
    <div className="relative w-full aspect-[959/593] overflow-hidden select-none">
      
      {/* Base Map */}
      <USAMap onClick={onClick} customize={customize} />

      {/* SVG Absolute Overlay */}
      <svg
        viewBox="0 0 959 593"
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-10 font-sans"
      >
        {stateLabels.map((lbl) => (
          <g key={lbl.abbr}>
            {/* Draw pointer line if present */}
            {lbl.line && (
              <line
                x1={lbl.line.x1}
                y1={lbl.line.y1}
                x2={lbl.line.x2}
                y2={lbl.line.y2}
                stroke={highContrast ? "#000000" : "rgba(255, 255, 255, 0.45)"}
                strokeWidth="1.2"
              />
            )}
            
            {/* Render label text */}
            <text
              x={lbl.x}
              y={lbl.y}
              textAnchor={lbl.align || "middle"}
              className="font-bold text-[10px]"
              style={{
                fontFamily: "system-ui, -apple-system, sans-serif",
                fill: highContrast ? "#000000" : "#1A202C",
                letterSpacing: "-0.015em",
                filter: highContrast 
                  ? "none" 
                  : "drop-shadow(0px 1px 1.5px rgba(255, 255, 255, 0.95))",
              }}
            >
              {lbl.name}
            </text>
          </g>
        ))}
      </svg>

      {/* Local custom styles to force USAMap SVG to be absolute and fill the aspect ratio container */}
      <style jsx global>{\`
        .us-state-map {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          width: 100% !important;
          height: 100% !important;
        }
      \`}</style>
    </div>
  );
}
`;

fs.writeFileSync("app/components/USAMapWithLabels.tsx", codeContent);
console.log("Generated USAMapWithLabels.tsx successfully!");
