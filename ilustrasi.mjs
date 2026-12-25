// Gambar sampul: cangkir enamel blirik di atas buku. Bintiknya acak, tapi selalu sama tiap build.
function acak(benih) {
  return () => {
    benih = (benih * 16807) % 2147483647;
    return benih / 2147483647;
  };
}

function bintik(x0, y0, x1, y1, jarak, benih) {
  const r = acak(benih);
  let d = '';
  for (let y = y0; y < y1; y += jarak)
    for (let x = x0; x < x1; x += jarak) {
      const cx = x + r() * jarak;
      const cy = y + r() * jarak;
      const besar = jarak * (0.2 + r() * 0.34);
      const titik = Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        const q = besar * (0.6 + r() * 0.75);
        return [cx + Math.cos(a) * q * 1.15, cy + Math.sin(a) * q * 0.85];
      });
      const tengah = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
      d += `M${tengah(titik[6], titik[0])}`;
      titik.forEach((p, i) => (d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${tengah(p, titik[(i + 1) % 7])}`));
      d += 'Z';
    }
  return d;
}

const BADAN = 'M188 130L201 334Q300 368 399 334L412 130Z';

export const gambarSampul = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500">
<defs>
<clipPath id="b"><path d="${BADAN}"/></clipPath>
<linearGradient id="e" x1="0" x2="1"><stop offset="0" stop-color="#2f9467"/><stop offset="1" stop-color="#1c7450"/></linearGradient>
<linearGradient id="k" x1="0" x2="1"><stop offset="0" stop-color="#5a2f1b"/><stop offset="1" stop-color="#2f160c"/></linearGradient>
</defs>
<g fill="#fff" opacity=".34"><path d="M52 80L196 50V206L52 236ZM210 47L354 17V173L210 203ZM52 252L196 222V362L52 392ZM210 219L354 189V329L210 359Z"/></g>
<path d="M150 440H590L560 462H190Z" fill="#06180f" opacity=".5"/>
<!-- buku bawah -->
<path d="M112 392H520V438H112Q96 415 112 392Z" fill="#f2b8bd"/>
<path d="M124 399H520V431H124Q114 415 124 399Z" fill="#fffaf0"/>
<path d="M124 407H520M122 415H520M123 423H520" stroke="#dccfb6" stroke-width="1.6"/>
<path d="M400 392H520V399H400ZM400 431H520V438H400Z" fill="#d98d95"/>
<!-- buku atas -->
<path d="M136 352L176 316H474L502 352Z" fill="#e4472f"/>
<path d="M300 350Q420 352 470 326L494 352H300Z" fill="#a92a1a"/>
<path d="M136 352H502V392H136Q120 372 136 352Z" fill="#c93722"/>
<path d="M148 359H502V385H148Q138 372 148 359Z" fill="#fffaf0"/>
<path d="M147 366H502M146 372H502M147 378H502" stroke="#dccfb6" stroke-width="1.6"/>
<path d="M452 385H470V428L461 419L452 428Z" fill="#f7c331"/>
<!-- gagang -->
<path d="M404 172C500 154 500 300 398 282" fill="none" stroke="#14573b" stroke-width="28"/>
<path d="M404 166C492 150 492 296 398 278" fill="none" stroke="#248058" stroke-width="16"/>
<!-- badan cangkir -->
<path d="${BADAN}" fill="url(#e)"/>
<g clip-path="url(#b)">
<path d="${bintik(180, 128, 420, 366, 21, 41)}" fill="#f4fbf2"/>
<path d="M344 120H430V380H330Q352 250 344 120Z" fill="#0b3d28" opacity=".34"/>
<path d="M204 140L222 140L230 340L215 336Z" fill="#fff" opacity=".6"/>
</g>
<path d="M201 334Q300 368 399 334" fill="none" stroke="#0e3f2a" stroke-width="7" stroke-linecap="round"/>
<ellipse cx="300" cy="130" rx="115" ry="25" fill="#0e3f2a"/>
<ellipse cx="300" cy="130" rx="106" ry="19" fill="#eef6ec"/>
<path d="M200 136A106 19 0 0 0 400 136A104 14 0 0 0 200 136Z" fill="url(#k)"/>
<path d="M226 134Q262 125 300 124" fill="none" stroke="#b07a55" stroke-width="3" stroke-linecap="round"/>
<!-- uap -->
<g fill="none" stroke="#fff" stroke-linecap="round" opacity=".8"><path d="M262 98C240 74 286 58 264 28" stroke-width="10"/><path d="M308 92C284 62 336 46 310 8" stroke-width="12"/><path d="M352 98C332 76 374 62 354 36" stroke-width="9"/></g>
<!-- pensil -->
<g transform="rotate(-7 90 470)"><path d="M6 482H176L170 490H16Z" fill="#06180f" opacity=".45"/><path d="M24 462H150V480H24Z" fill="#f7c331"/><path d="M24 473H150V480H24Z" fill="#c98f10"/><path d="M150 462L182 471L150 480Z" fill="#f3d9b1"/><path d="M171 468L182 471L171 474Z" fill="#1c1c1c"/><path d="M12 462H24V480H12Q6 471 12 462Z" fill="#e4472f"/></g>
</svg>`;

export const ikon = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#f7c331"/><path d="M44 24C60 20 60 46 42 42" fill="none" stroke="#14573b" stroke-width="6"/><path d="M12 18H46L43 50Q29 56 15 50Z" fill="#248058"/><g fill="#f4fbf2"><circle cx="20" cy="29" r="3.5"/><circle cx="31" cy="26" r="2.5"/><circle cx="38" cy="33" r="3.5"/><circle cx="27" cy="38" r="4"/><circle cx="20" cy="45" r="2.5"/><circle cx="36" cy="45" r="3"/></g><path d="M11 18H47" stroke="#0e3f2a" stroke-width="5" stroke-linecap="round"/></svg>`;
