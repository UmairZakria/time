"use client";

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

const stateLabels: StateLabel[] = [
  {
    "abbr": "AK",
    "name": "Alaska",
    "x": 110,
    "y": 511,
    "align": "middle"
  },
  {
    "abbr": "HI",
    "name": "Hawaii",
    "x": 330,
    "y": 555,
    "align": "middle"
  },
  {
    "abbr": "AL",
    "name": "Alabama",
    "x": 654,
    "y": 415,
    "align": "middle"
  },
  {
    "abbr": "AR",
    "name": "Arkansas",
    "x": 548,
    "y": 374,
    "align": "middle"
  },
  {
    "abbr": "AZ",
    "name": "Arizona",
    "x": 194,
    "y": 365,
    "align": "middle"
  },
  {
    "abbr": "CA",
    "name": "California",
    "x": 84,
    "y": 267,
    "align": "middle"
  },
  {
    "abbr": "CO",
    "name": "Colorado",
    "x": 317,
    "y": 272,
    "align": "middle"
  },
  {
    "abbr": "CT",
    "name": "Connecticut",
    "x": 925,
    "y": 200,
    "align": "start",
    "line": {
      "x1": 920,
      "y1": 197,
      "x2": 859,
      "y2": 180
    }
  },
  {
    "abbr": "DE",
    "name": "Delaware",
    "x": 925,
    "y": 260,
    "align": "start",
    "line": {
      "x1": 920,
      "y1": 257,
      "x2": 828,
      "y2": 241
    }
  },
  {
    "abbr": "FL",
    "name": "Florida",
    "x": 760,
    "y": 515,
    "align": "middle"
  },
  {
    "abbr": "GA",
    "name": "Georgia",
    "x": 714,
    "y": 405,
    "align": "middle"
  },
  {
    "abbr": "IA",
    "name": "Iowa",
    "x": 523,
    "y": 214,
    "align": "middle"
  },
  {
    "abbr": "ID",
    "name": "Idaho",
    "x": 193,
    "y": 111,
    "align": "middle"
  },
  {
    "abbr": "IL",
    "name": "Illinois",
    "x": 590,
    "y": 260,
    "align": "middle"
  },
  {
    "abbr": "IN",
    "name": "Indiana",
    "x": 644,
    "y": 255,
    "align": "middle"
  },
  {
    "abbr": "KS",
    "name": "Kansas",
    "x": 440,
    "y": 291,
    "align": "middle"
  },
  {
    "abbr": "KY",
    "name": "Kentucky",
    "x": 659,
    "y": 300,
    "align": "middle"
  },
  {
    "abbr": "LA",
    "name": "Louisiana",
    "x": 566,
    "y": 456,
    "align": "middle"
  },
  {
    "abbr": "MA",
    "name": "Massachusetts",
    "x": 925,
    "y": 140,
    "align": "start",
    "line": {
      "x1": 920,
      "y1": 137,
      "x2": 873,
      "y2": 160
    }
  },
  {
    "abbr": "MD",
    "name": "Maryland",
    "x": 925,
    "y": 290,
    "align": "start",
    "line": {
      "x1": 920,
      "y1": 287,
      "x2": 797,
      "y2": 252
    }
  },
  {
    "abbr": "ME",
    "name": "Maine",
    "x": 896,
    "y": 87,
    "align": "middle"
  },
  {
    "abbr": "MI",
    "name": "Michigan",
    "x": 685,
    "y": 155,
    "align": "middle"
  },
  {
    "abbr": "MN",
    "name": "Minnesota",
    "x": 520,
    "y": 117,
    "align": "middle"
  },
  {
    "abbr": "MO",
    "name": "Missouri",
    "x": 543,
    "y": 295,
    "align": "middle"
  },
  {
    "abbr": "MS",
    "name": "Mississippi",
    "x": 594,
    "y": 419,
    "align": "middle"
  },
  {
    "abbr": "MT",
    "name": "Montana",
    "x": 273,
    "y": 87,
    "align": "middle"
  },
  {
    "abbr": "NC",
    "name": "North Carolina",
    "x": 772,
    "y": 332,
    "align": "middle"
  },
  {
    "abbr": "ND",
    "name": "North Dakota",
    "x": 414,
    "y": 92,
    "align": "middle"
  },
  {
    "abbr": "NE",
    "name": "Nebraska",
    "x": 419,
    "y": 223,
    "align": "middle"
  },
  {
    "abbr": "NH",
    "name": "New Hampshire",
    "x": 925,
    "y": 110,
    "align": "start",
    "line": {
      "x1": 920,
      "y1": 107,
      "x2": 869,
      "y2": 122
    }
  },
  {
    "abbr": "NJ",
    "name": "New Jersey",
    "x": 925,
    "y": 230,
    "align": "start",
    "line": {
      "x1": 920,
      "y1": 227,
      "x2": 834,
      "y2": 217
    }
  },
  {
    "abbr": "NM",
    "name": "New Mexico",
    "x": 297,
    "y": 374,
    "align": "middle"
  },
  {
    "abbr": "NV",
    "name": "Nevada",
    "x": 133,
    "y": 252,
    "align": "middle"
  },
  {
    "abbr": "NY",
    "name": "New York",
    "x": 808,
    "y": 155,
    "align": "middle"
  },
  {
    "abbr": "OH",
    "name": "Ohio",
    "x": 700,
    "y": 236,
    "align": "middle"
  },
  {
    "abbr": "OK",
    "name": "Oklahoma",
    "x": 433,
    "y": 361,
    "align": "middle"
  },
  {
    "abbr": "OR",
    "name": "Oregon",
    "x": 96,
    "y": 118,
    "align": "middle"
  },
  {
    "abbr": "PA",
    "name": "Pennsylvania",
    "x": 782,
    "y": 211,
    "align": "middle"
  },
  {
    "abbr": "RI",
    "name": "Rhode Island",
    "x": 925,
    "y": 170,
    "align": "start",
    "line": {
      "x1": 920,
      "y1": 167,
      "x2": 878,
      "y2": 172
    }
  },
  {
    "abbr": "SC",
    "name": "South Carolina",
    "x": 752,
    "y": 380,
    "align": "middle"
  },
  {
    "abbr": "SD",
    "name": "South Dakota",
    "x": 413,
    "y": 163,
    "align": "middle"
  },
  {
    "abbr": "TN",
    "name": "Tennessee",
    "x": 658,
    "y": 341,
    "align": "middle"
  },
  {
    "abbr": "TX",
    "name": "Texas",
    "x": 404,
    "y": 453,
    "align": "middle"
  },
  {
    "abbr": "UT",
    "name": "Utah",
    "x": 216,
    "y": 249,
    "align": "middle"
  },
  {
    "abbr": "VA",
    "name": "Virginia",
    "x": 765,
    "y": 285,
    "align": "middle"
  },
  {
    "abbr": "VT",
    "name": "Vermont",
    "x": 830,
    "y": 85,
    "align": "end",
    "line": {
      "x1": 835,
      "y1": 82,
      "x2": 846,
      "y2": 127
    }
  },
  {
    "abbr": "WA",
    "name": "Washington",
    "x": 116,
    "y": 49,
    "align": "middle"
  },
  {
    "abbr": "WI",
    "name": "Wisconsin",
    "x": 575,
    "y": 152,
    "align": "middle"
  },
  {
    "abbr": "WV",
    "name": "West Virginia",
    "x": 749,
    "y": 264,
    "align": "middle"
  },
  {
    "abbr": "WY",
    "name": "Wyoming",
    "x": 294,
    "y": 181,
    "align": "middle"
  }
];

export default function USAMapWithLabels({ onClick, customize, highContrast = false }: USAMapWithLabelsProps) {
  return (
    <div className="relative w-full overflow-hidden select-none" style={{ aspectRatio: "959 / 593" }}>
      
      {/* Base Map */}
      <USAMap onClick={onClick} customize={customize} />

      {/* SVG Absolute Overlay */}
      <svg
        viewBox="0 0 959 593"
        className="absolute inset-0  w-full h-full pointer-events-none select-none z-10 font-sans"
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
                stroke={highContrast ? "#000000" : "rgba(255, 255, 255, 1)"}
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
      <style jsx global>{`
        .us-state-map {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          width: 100% !important;
          height: 100% !important;
        }
      `}</style>
    </div>
  );
}
