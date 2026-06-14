const dataFn = require("../node_modules/react-usa-map/dist/data/usa-map-dimensions.js").default;
const statesData = dataFn();

function parsePathCentroid(pathStr) {
  // Simple SVG path parser to compute bounding box
  // Commands can be M, m, L, l, H, h, V, v, C, c, S, s, Q, q, T, t, A, a, Z, z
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
      // Cubic bezier relative: dx1, dy1, dx2, dy2, dx, dy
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
    centerY: Math.round((minY + maxY) / 2),
    minX, maxX, minY, maxY
  };
}

const centroids = {};
Object.keys(statesData).forEach(abbr => {
  centroids[abbr] = parsePathCentroid(statesData[abbr].dimensions);
});

console.log(JSON.stringify(centroids, null, 2));
