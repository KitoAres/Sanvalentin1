/* Generador QR offline puro JS (ISO/IEC 18004, Byte mode, ECC M, v1..10) */
(function (global) {
  const VERSIONS_M = {
    1:  [26,  10, 1, 16, 0, 0, []],
    2:  [44,  16, 1, 28, 0, 0, [6, 18]],
    3:  [70,  26, 1, 44, 0, 0, [6, 22]],
    4:  [100, 18, 2, 32, 0, 0, [6, 26]],
    5:  [134, 24, 2, 43, 0, 0, [6, 30]],
    6:  [172, 16, 4, 27, 0, 0, [6, 34]],
    7:  [196, 18, 4, 31, 0, 0, [6, 22, 38]],
    8:  [242, 22, 2, 38, 2, 39, [6, 24, 42]],
    9:  [292, 22, 3, 36, 2, 37, [6, 26, 46]],
    10: [346, 26, 4, 43, 1, 44, [6, 28, 50]]
  };

  const GF_EXP = new Array(512).fill(0);
  const GF_LOG = new Array(256).fill(0);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenPoly(deg) {
    let g = [1];
    for (let i = 0; i < deg; i++) {
      const nxt = new Array(g.length + 1).fill(0);
      const a = GF_EXP[i];
      for (let j = 0; j < g.length; j++) {
        nxt[j] ^= g[j];
        nxt[j + 1] ^= gfMul(g[j], a);
      }
      g = nxt;
    }
    return g;
  }

  function rsComputeEC(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const rem = data.concat(new Array(ecLen).fill(0));
    for (let i = 0; i < data.length; i++) {
      const coef = rem[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          rem[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return rem.slice(data.length);
  }

  function bchFormat(data5) {
    let d = data5 << 10;
    const poly = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((d >> i) & 1) d ^= poly << (i - 10);
    }
    return ((data5 << 10) | d) ^ 0x5412;
  }

  function bchVersion(ver) {
    let d = ver << 12;
    const poly = 0x1F25;
    for (let i = 17; i >= 12; i--) {
      if ((d >> i) & 1) d ^= poly << (i - 12);
    }
    return (ver << 12) | d;
  }

  function encodeUTF8(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function createMatrix(text) {
    const raw = encodeUTF8(text);
    let ver = null;
    for (let v = 1; v <= 10; v++) {
      const cfg = VERSIONS_M[v];
      const totalData = cfg[2] * cfg[3] + cfg[4] * cfg[5];
      const countBits = v < 10 ? 8 : 16;
      const capBytes = Math.floor((totalData * 8 - 4 - countBits) / 8);
      if (raw.length <= capBytes) {
        ver = v;
        break;
      }
    }
    if (ver === null) throw new Error("El enlace es demasiado largo para el QR (máx. ~213 caracteres).");

    const [, ecLen, g1b, g1d, g2b, g2d, aligns] = VERSIONS_M[ver];
    const totalData = g1b * g1d + g2b * g2d;

    const bits = [];
    function push(val, n) {
      for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }

    push(0b0100, 4);
    push(raw.length, ver < 10 ? 8 : 16);
    raw.forEach((b) => push(b, 8));

    const rem = totalData * 8 - bits.length;
    push(0, Math.min(4, rem));
    while (bits.length % 8 !== 0) bits.push(0);

    const cw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let val = 0;
      for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
      cw.push(val);
    }
    const pads = [0xEC, 0x11];
    let pidx = 0;
    while (cw.length < totalData) {
      cw.push(pads[pidx % 2]);
      pidx++;
    }

    const dataBlocks = [];
    const ecBlocks = [];
    let pos = 0;
    for (let i = 0; i < g1b; i++) {
      const blk = cw.slice(pos, pos + g1d);
      pos += g1d;
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeEC(blk, ecLen));
    }
    for (let i = 0; i < g2b; i++) {
      const blk = cw.slice(pos, pos + g2d);
      pos += g2d;
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeEC(blk, ecLen));
    }

    const finalCw = [];
    const maxD = Math.max(...dataBlocks.map((b) => b.length));
    for (let i = 0; i < maxD; i++) {
      for (const b of dataBlocks) if (i < b.length) finalCw.push(b[i]);
    }
    for (let i = 0; i < ecLen; i++) {
      for (const b of ecBlocks) finalCw.push(b[i]);
    }

    const size = ver * 4 + 17;
    const mat = Array.from({ length: size }, () => new Array(size).fill(0));
    const func = Array.from({ length: size }, () => new Array(size).fill(false));

    function setFunc(r, c, val) {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mat[r][c] = val ? 1 : 0;
        func[r][c] = true;
      }
    }

    function placeFinder(tr, tc) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = tr + r, cc = tc + c;
          if (rr >= 0 && rr < size && cc >= 0 && cc < size) {
            const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
            if (!inOuter) setFunc(rr, cc, 0);
            else {
              const dark = r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
              setFunc(rr, cc, dark);
            }
          }
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    for (const r0 of aligns) {
      for (const c0 of aligns) {
        if ((r0 === 6 && c0 === 6) || (r0 === 6 && c0 === size - 7) || (r0 === size - 7 && c0 === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            setFunc(r0 + dr, c0 + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
          }
        }
      }
    }

    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    setFunc(4 * ver + 9, 8, 1);

    for (let i = 0; i < 9; i++) {
      if (!func[8][i]) setFunc(8, i, 0);
      if (!func[i][8]) setFunc(i, 8, 0);
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, size - 1 - i, 0);
      if (i < 7) setFunc(size - 1 - i, 8, 0);
    }

    if (ver >= 7) {
      const vb = bchVersion(ver);
      for (let i = 0; i < 18; i++) {
        const bit = (vb >> i) & 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFunc(b, a, bit);
        setFunc(a, b, bit);
      }
    }

    const dataBits = [];
    for (const byte of finalCw) {
      for (let i = 7; i >= 0; i--) dataBits.push((byte >> i) & 1);
    }

    let bitIdx = 0;
    let up = true;
    let col = size - 1;
    while (col > 0) {
      if (col === 6) col--;
      for (let k = 0; k < size; k++) {
        const r = up ? size - 1 - k : k;
        for (const dc of [0, -1]) {
          const c = col + dc;
          if (!func[r][c]) {
            mat[r][c] = bitIdx < dataBits.length ? dataBits[bitIdx] : 0;
            bitIdx++;
          }
        }
      }
      up = !up;
      col -= 2;
    }

    function maskFn(m, r, c) {
      if (m === 0) return (r + c) % 2 === 0;
      if (m === 1) return r % 2 === 0;
      if (m === 2) return c % 3 === 0;
      if (m === 3) return (r + c) % 3 === 0;
      if (m === 4) return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      if (m === 5) return ((r * c) % 2 + (r * c) % 3) === 0;
      if (m === 6) return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
      return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
    }

    function applyFormat(grid, m) {
      const fb = bchFormat(m);
      for (let i = 0; i < 15; i++) {
        const bit = (fb >> i) & 1;
        if (i < 6) grid[i][8] = bit;
        else if (i < 8) grid[i + 1][8] = bit;
        else grid[size - 15 + i][8] = bit;

        if (i < 8) grid[8][size - 1 - i] = bit;
        else if (i < 9) grid[8][7] = bit;
        else grid[8][14 - i] = bit;
      }
    }

    function penalty(grid) {
      let p = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 1; c < size; c++) {
          if (grid[r][c] === grid[r][c - 1]) run++;
          else { if (run >= 5) p += run - 2; run = 1; }
        }
        if (run >= 5) p += run - 2;
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (grid[r][c] === grid[r - 1][c]) run++;
          else { if (run >= 5) p += run - 2; run = 1; }
        }
        if (run >= 5) p += run - 2;
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const s = grid[r][c] + grid[r][c + 1] + grid[r + 1][c] + grid[r + 1][c + 1];
          if (s === 0 || s === 4) p += 3;
        }
      }
      let dark = 0;
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) dark += grid[r][c];
      const pct = Math.abs(Math.floor((dark * 100) / (size * size)) - 50);
      p += Math.floor(pct / 5) * 10;
      return p;
    }

    let bestP = Infinity;
    let bestGrid = null;
    for (let m = 0; m < 8; m++) {
      const g = mat.map((row) => row.slice());
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!func[r][c] && maskFn(m, r, c)) g[r][c] ^= 1;
        }
      }
      applyFormat(g, m);
      const sc = penalty(g);
      if (sc < bestP) {
        bestP = sc;
        bestGrid = g;
      }
    }
    return bestGrid;
  }

  global.MiniQR = { createMatrix };
})(window);
