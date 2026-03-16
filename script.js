// ================================================================
// KaTeX — auto-render au chargement
// ================================================================
document.addEventListener("DOMContentLoaded", () => {
  rk(document.body);
  drawMultGrid();
  buildSieveGrid(100);
});

function rk(el) {
  renderMathInElement(el, {
    delimiters: [
      {left:"\\[",right:"\\]",display:true},
      {left:"\\(",right:"\\)",display:false}
    ],
    throwOnError: false
  });
}

// ================================================================
// PGCD (Euclide)
// ================================================================
function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { [a,b] = [b, a%b]; }
  return a;
}
function gcdSteps(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  const steps = [];
  while (b) {
    const q = Math.floor(a/b), r = a%b;
    steps.push({a,b,q,r});
    [a,b] = [b,r];
  }
  return {g: a, steps};
}

// ================================================================
// 01 — MULTIPLES GRID
// ================================================================
function drawMultGrid() {
  const a = parseInt(document.getElementById('mult-a').value) || 3;
  const b = parseInt(document.getElementById('mult-b').value) || 4;
  const grid = document.getElementById('mult-grid');
  const legend = document.getElementById('mult-legend');

  // Adjust columns to fit
  const N = 120;
  grid.style.gridTemplateColumns = 'repeat(12,1fr)';
  grid.innerHTML = '';

  for (let i = 1; i <= N; i++) {
    const isA = i % a === 0;
    const isB = i % b === 0;
    const div = document.createElement('div');
    div.className = 'mult-cell' + (isA && isB ? ' both' : isA ? ' hit' : isB ? ' hitB' : '');
    div.textContent = i;
    grid.appendChild(div);
  }

  legend.innerHTML = `
    <span style="display:flex;align-items:center;gap:4px;"><span style="width:12px;height:12px;background:var(--cyan-dim);border:1px solid rgba(0,212,255,0.4);border-radius:2px;display:inline-block;"></span> multiples de ${a}</span>
    <span style="display:flex;align-items:center;gap:4px;"><span style="width:12px;height:12px;background:rgba(245,166,35,0.15);border:1px solid rgba(245,166,35,0.4);border-radius:2px;display:inline-block;"></span> multiples de ${b}</span>
    <span style="display:flex;align-items:center;gap:4px;"><span style="width:12px;height:12px;background:rgba(167,139,250,0.2);border:1px solid rgba(167,139,250,0.5);border-radius:2px;display:inline-block;"></span> multiples de ${a} ET ${b} (multiples de ${a*b/gcd(a,b)})</span>`;
}

// ================================================================
// 01 — DIVISORS
// ================================================================
function showDivisors() {
  const n = parseInt(document.getElementById('div-n').value);
  if (!n || n < 1) return;
  const divs = [];
  for (let i = 1; i <= n; i++) { if (n % i === 0) divs.push(i); }

  const tape = document.getElementById('div-tape');
  tape.innerHTML = '';
  const maxShow = Math.min(divs.length, 100);
  for (let i = 0; i < maxShow; i++) {
    const chip = document.createElement('div');
    chip.className = 'div-chip is-div';
    chip.textContent = divs[i];
    tape.appendChild(chip);
  }
  const res = document.getElementById('div-result');
  res.className = 'result-box res-info';
  const isPrime = divs.length === 2;
  res.textContent = `${n} a ${divs.length} diviseur${divs.length>1?'s':''} : { ${divs.join(', ')} }${isPrime ? ' — nombre premier !' : ''}`;
}

function checkMultiple() {
  const a = parseInt(document.getElementById('mc-a').value);
  const b = parseInt(document.getElementById('mc-b').value);
  const el = document.getElementById('mc-result');
  if (!b) { el.textContent = 'b doit être non nul.'; return; }
  const r = a % b;
  const ok = r === 0;
  el.className = 'result-box ' + (ok ? 'res-ok' : 'res-ko');
  if (ok) {
    const k = a / b;
    el.textContent = `✓ ${a} est multiple de ${b} : ${a} = ${k} × ${b}`;
  } else {
    el.textContent = `✗ ${a} n'est pas multiple de ${b} : ${a} = ${Math.floor(a/b)} × ${b} + ${r} (reste ${r} ≠ 0)`;
  }
}

// ================================================================
// 02 — PARITÉ
// ================================================================
function checkParity() {
  const n = parseInt(document.getElementById('parity-n').value);
  const el = document.getElementById('parity-result');
  const even = n % 2 === 0;
  el.className = 'result-box ' + (even ? 'res-info' : 'res-amber');
  if (even) {
    el.textContent = `${n} est PAIR : ${n} = 2 × ${n/2}`;
  } else {
    const k = (n-1)/2;
    el.textContent = `${n} est IMPAIR : ${n} = 2 × ${k} + 1`;
  }
}

// ================================================================
// 03 — FRACTIONS
// ================================================================
function reduceFraction() {
  const p = parseInt(document.getElementById('frac-p').value);
  const q = parseInt(document.getElementById('frac-q').value);
  if (!q) return;
  const g = gcd(Math.abs(p), Math.abs(q));
  const pr = p / g, qr = q / g;
  const display = document.getElementById('frac-display');
  const steps = document.getElementById('euclid-steps');

  let html = `<div class="frac-display">
    <div>
      <div class="frac-box"><span>${p}</span><div class="frac-line"></div><span>${q}</span></div>
      <div class="frac-gcd" style="text-align:center;">fraction initiale</div>
    </div>
    <span class="frac-arrow">→</span>
    <div>
      <div class="frac-box" style="color:var(--amber)"><span>÷ ${g}</span></div>
    </div>
    <span class="frac-arrow">→</span>
    <div>`;
  if (g === 1) {
    html += `<div class="frac-box reduced"><span>${pr}</span><div class="frac-line"></div><span>${qr}</span></div>
      <div class="frac-gcd" style="text-align:center;color:var(--cyan);">déjà irréductible (pgcd = 1)</div>`;
  } else {
    html += `<div class="frac-box reduced"><span>${pr}</span><div class="frac-line"></div><span>${qr}</span></div>
      <div class="frac-gcd" style="text-align:center;color:var(--cyan);">irréductible (pgcd = ${g})</div>`;
  }
  html += `</div></div>`;
  display.innerHTML = html;

  // Euclid steps
  const {steps: eucSteps} = gcdSteps(Math.abs(p), Math.abs(q));
  let stepsHtml = `<div style="font-size:0.75rem;color:var(--muted);margin-bottom:0.4rem;letter-spacing:0.1em;text-transform:uppercase;">Algorithme d'Euclide — calcul du pgcd(${Math.abs(p)}, ${Math.abs(q)})</div>`;
  eucSteps.forEach((s, i) => {
    stepsHtml += `<div><span class="step-num">[${i+1}]</span>  ${s.a} = ${s.q} × ${s.b} + <strong>${s.r}</strong></div>`;
  });
  const g2 = gcd(Math.abs(p), Math.abs(q));
  stepsHtml += `<div class="step-last">→ pgcd(${Math.abs(p)}, ${Math.abs(q)}) = ${g2}</div>`;
  steps.innerHTML = stepsHtml;
  steps.style.display = 'block';
}

function computeGCD() {
  const a = parseInt(document.getElementById('gcd-a').value);
  const b = parseInt(document.getElementById('gcd-b').value);
  const el = document.getElementById('gcd-result');
  if (!a || !b) { el.textContent = 'Entrée invalide.'; return; }
  const g = gcd(Math.abs(a), Math.abs(b));
  const {steps} = gcdSteps(Math.abs(a), Math.abs(b));
  el.className = 'result-box res-info';
  el.innerHTML = `pgcd(${a}, ${b}) = <strong>${g}</strong><br>
    <span style="font-size:0.8rem;color:var(--muted);">Étapes Euclide : ${steps.map(s=>`${s.a}=${s.q}×${s.b}+${s.r}`).join(' → ')}</span>`;
}

// ================================================================
// 04 — DÉMOS INTERACTIVES
// ================================================================
function demoMultiples() {
  const a = parseInt(document.getElementById('demo-a').value);
  const m = parseInt(document.getElementById('demo-m').value);
  const n = parseInt(document.getElementById('demo-n').value);
  const el = document.getElementById('demo-mult-result');
  const isM = m % a === 0, isN = n % a === 0;
  if (!isM || !isN) {
    el.className = 'result-box res-ko';
    el.textContent = `Attention : ${!isM?m:n} n'est pas multiple de ${a}. Choisis m et n multiples de a.`;
    return;
  }
  const km = m/a, kn = n/a;
  el.className = 'result-box res-ok';
  el.innerHTML = `✓ ${m} = ${km} × ${a}  et  ${n} = ${kn} × ${a}<br>Donc ${m} + ${n} = (${km}+${kn}) × ${a} = ${km+kn} × ${a} = ${m+n}  → multiple de ${a} ✓`;
}

function demoOdd() {
  const n = parseInt(document.getElementById('demo-odd').value);
  const el = document.getElementById('demo-odd-result');
  if (n % 2 === 0) {
    el.className = 'result-box res-ko';
    el.textContent = `${n} est pair, choisis un entier impair.`;
    return;
  }
  const k = (n-1)/2;
  const n2 = n*n;
  const l = 2*k*k + 2*k;
  el.className = 'result-box res-ok';
  el.innerHTML = `n = ${n} = 2×${k}+1 (impair)<br>n² = ${n}² = ${n2} = 2×${k}×(${k}+1) + 1 ... = 2×${l}+1 → impair ✓`;
}

// ================================================================
// 05 — CRIBLE D'ÉRATOSTHÈNE
// ================================================================
let sieveRunning = false;

function buildSieveGrid(max) {
  const grid = document.getElementById('sieve-grid');
  const cols = max <= 100 ? 10 : max <= 150 ? 10 : 10;
  grid.style.gridTemplateColumns = `repeat(${cols},1fr)`;
  grid.innerHTML = '';
  for (let i = 1; i <= max; i++) {
    const div = document.createElement('div');
    div.className = 'sieve-cell' + (i===1?' one':'');
    div.id = 'sc-'+i;
    div.textContent = i;
    grid.appendChild(div);
  }
}

function resetSieve() {
  sieveRunning = false;
  const max = parseInt(document.getElementById('sieve-max').value);
  buildSieveGrid(max);
  document.getElementById('sieve-result').textContent = '';
  document.getElementById('sieve-result').className = 'result-box';
}

async function runSieve() {
  if (sieveRunning) return;
  sieveRunning = true;
  const max = parseInt(document.getElementById('sieve-max').value);
  buildSieveGrid(max);
  const sieve = new Array(max+1).fill(true);
  sieve[0] = sieve[1] = false;

  for (let p = 2; p*p <= max; p++) {
    if (!sieveRunning) return;
    if (!sieve[p]) continue;
    // highlight p
    const pCell = document.getElementById('sc-'+p);
    if (pCell) pCell.classList.add('sieving');
    await sleep(300);
    // cross out multiples
    for (let k = p*p; k <= max; k += p) {
      if (!sieveRunning) return;
      sieve[k] = false;
      const cell = document.getElementById('sc-'+k);
      if (cell) { cell.classList.remove('sieving'); cell.classList.add('composite'); }
      if (max <= 100) await sleep(30);
    }
    if (pCell) { pCell.classList.remove('sieving'); pCell.classList.add('prime'); }
  }
  // Mark remaining primes
  for (let i = 2; i <= max; i++) {
    if (sieve[i]) {
      const cell = document.getElementById('sc-'+i);
      if (cell && !cell.classList.contains('prime')) cell.classList.add('prime');
    }
  }
  const primes = [];
  for (let i = 2; i <= max; i++) if (sieve[i]) primes.push(i);
  const el = document.getElementById('sieve-result');
  el.className = 'result-box res-info';
  el.textContent = `Il y a ${primes.length} nombres premiers jusqu'à ${max} : ${primes.slice(0,20).join(', ')}${primes.length>20?', …':''}`;
  sieveRunning = false;
}

// ================================================================
// Primality test
// ================================================================
function isPrime(n) {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d*d <= n; d += 2) if (n%d===0) return false;
  return true;
}

function testPrime() {
  const n = parseInt(document.getElementById('prime-n').value);
  const el = document.getElementById('prime-result');
  const fEl = document.getElementById('prime-factors');
  if (n < 2) { el.textContent = 'Entrer un entier ≥ 2.'; return; }
  if (isPrime(n)) {
    el.className = 'result-box res-ok';
    el.textContent = `✓ ${n} est premier (diviseurs : 1 et ${n} uniquement)`;
    fEl.innerHTML = '';
  } else {
    el.className = 'result-box res-ko';
    // Find smallest divisor
    let d = 2;
    while (n%d !== 0) d++;
    el.textContent = `✗ ${n} n'est pas premier : ${n} = ${d} × ${n/d} (divisible par ${d})`;
    // Show factorization
    const factors = factorizeN(n);
    fEl.innerHTML = `<div class="result-box res-amber" style="margin-top:0.5rem;">Décomposition : ${n} = ${factors.map(([p,e])=>e>1?`${p}^${e}`:`${p}`).join(' × ')}</div>`;
  }
}

function factorizeN(n) {
  const factors = [];
  let d = 2;
  while (d*d <= n) {
    if (n%d===0) {
      let e=0; while(n%d===0){e++;n=Math.floor(n/d);}
      factors.push([d,e]);
    }
    d++;
  }
  if (n>1) factors.push([n,1]);
  return factors;
}

function factorize() {
  let n = parseInt(document.getElementById('factor-n').value);
  const orig = n;
  const el = document.getElementById('factor-result');
  if (n < 2) { el.textContent = 'Entrer un entier ≥ 2.'; return; }
  const factors = factorizeN(n);
  el.className = 'result-box res-info';
  const expr = factors.map(([p,e])=>e>1?`${p}^${e}`:`${p}`).join(' × ');
  el.innerHTML = `${orig} = ${expr}`;
}

// ================================================================
// 06 — ALGORITHMES
// ================================================================
function algo1() {
  const a = parseInt(document.getElementById('algo1-a').value);
  const b = parseInt(document.getElementById('algo1-b').value);
  const el = document.getElementById('algo1-result');
  if (!b) { el.textContent='b ≠ 0 requis'; return; }
  const r = ((a % b) + b) % b; // handle negatives
  const ok = r===0;
  el.className = 'result-box ' + (ok?'res-ok':'res-ko');
  if (ok) el.textContent = `r = ${a} mod ${b} = ${r}  →  ${a} EST multiple de ${b}  (${a} = ${a/b} × ${b})`;
  else el.textContent = `r = ${a} mod ${b} = ${r} ≠ 0  →  ${a} N'EST PAS multiple de ${b}`;
}

function algo2() {
  const a = parseInt(document.getElementById('algo2-a').value);
  const b = parseInt(document.getElementById('algo2-b').value);
  const container = document.getElementById('algo2-cells');
  const el = document.getElementById('algo2-result');
  container.innerHTML = '';
  if (a < 1) { el.textContent='a ≥ 1 requis'; return; }

  // List multiples up to b
  const mults = [];
  for (let k=1; k*a<=b; k++) mults.push(k*a);
  mults.forEach((v, i) => {
    const div = document.createElement('div');
    div.className = 'algo-cell' + (i===mults.length-1?' found':'');
    div.textContent = v;
    container.appendChild(div);
  });
  const q = Math.floor(b/a), m = q*a;
  el.className = 'result-box res-ok';
  el.textContent = `q = ⌊${b}/${a}⌋ = ${q}  →  plus grand multiple de ${a} ≤ ${b} : ${m}`;
}

let algo3Running = false;
function resetAlgo3() {
  algo3Running = false;
  document.getElementById('algo3-cells').innerHTML = '';
  document.getElementById('algo3-result').innerHTML = '';
}

async function algo3Animated() {
  if (algo3Running) return;
  algo3Running = true;
  const n = parseInt(document.getElementById('algo3-n').value);
  const container = document.getElementById('algo3-cells');
  const el = document.getElementById('algo3-result');
  container.innerHTML = ''; el.innerHTML = '';
  if (n < 2) { el.textContent='n ≥ 2 requis'; algo3Running=false; return; }
  if (n===2) {
    el.className='result-box res-ok'; el.textContent=`2 est premier.`; algo3Running=false; return;
  }

  let d = 2, foundDiv = null;
  const cells = [];
  while (d*d <= n) {
    const div = document.createElement('div');
    div.className = 'algo-cell';
    div.textContent = `d=${d}`;
    container.appendChild(div);
    cells.push({el:div, d});
    d++;
  }

  // Animate
  d = 2; let idx=0;
  while (d*d <= n && algo3Running) {
    if (cells[idx]) cells[idx].el.classList.add('active');
    await sleep(120);
    if (n % d === 0) { foundDiv = d; if(cells[idx]) cells[idx].el.classList.add('found'); break; }
    if (cells[idx]) { cells[idx].el.classList.remove('active'); cells[idx].el.style.opacity='0.4'; }
    d++; idx++;
  }

  if (!algo3Running) return;
  el.className = 'result-box ' + (foundDiv ? 'res-ko' : 'res-ok');
  if (foundDiv) {
    el.textContent = `d=${foundDiv} : ${n} = ${foundDiv} × ${n/foundDiv}  →  ${n} N'EST PAS premier`;
  } else {
    el.textContent = `Aucun diviseur trouvé entre 2 et ⌊√${n}⌋=${Math.floor(Math.sqrt(n))}  →  ${n} EST PREMIER ✓`;
  }
  algo3Running = false;
}

function sleep(ms) { return new Promise(r=>setTimeout(r,ms)); }

// ================================================================
// PROOF TOGGLES
// ================================================================
function toggleProof(id, btn) {
  const body = document.getElementById(id);
  body.classList.toggle('visible');
  btn.classList.toggle('open');
  if (body.classList.contains('visible')) rk(body);
}

// ================================================================
// CHRONO
// ================================================================
let chronoIv=null, chronoSecs=0, chronoPaused=false, chronoVisible=false;
function toggleChronoVisibility() {
  chronoVisible = !chronoVisible;
  document.getElementById('chrono-bar').classList.toggle('hidden', !chronoVisible);
  document.getElementById('chrono-toggle-btn').textContent = chronoVisible ? '⏱ Masquer chronomètre' : '⏱ Afficher chronomètre';
  if (chronoVisible && !chronoIv) {
    chronoIv = setInterval(()=>{ if(!chronoPaused){chronoSecs++; updateChronoDisplay();} }, 1000);
  }
}
function toggleChrono() {
  chronoPaused = !chronoPaused;
  document.getElementById('chrono-pause-btn').textContent = chronoPaused ? 'Reprendre' : 'Pause';
}
function resetChrono() {
  chronoSecs=0; chronoPaused=false;
  document.getElementById('chrono-pause-btn').textContent='Pause';
  updateChronoDisplay();
}
function updateChronoDisplay() {
  const m=String(Math.floor(chronoSecs/60)).padStart(2,'0');
  const s=String(chronoSecs%60).padStart(2,'0');
  document.getElementById('chrono-display').textContent=`${m}:${s}`;
}

// ================================================================
// QCM
// ================================================================
let qcmScore=0, qcmTotal=0;
function generateQCM() {
  qcmScore=0; qcmTotal=0; updateScore();
  const container=document.getElementById('qcm-container');
  container.innerHTML='';
  buildQCMQuestions().forEach((q,i)=>container.appendChild(renderQ(q,i)));
  rk(container);
}
function updateScore() { document.getElementById('qcm-score').textContent=`${qcmScore} / ${qcmTotal}`; }

function buildQCMQuestions() {
  const qs=[];

  // Q1 — Multiple ou diviseur ?
  const multBases = [3,4,5,6,7,8,9];
  const a1 = multBases[Math.floor(Math.random()*multBases.length)];
  const k1 = Math.floor(Math.random()*8)+2;
  const m1 = a1*k1;
  qs.push({
    q:`\\(${m1}\\) est-il un multiple de \\(${a1}\\)&nbsp;?`,
    choices:['Oui','Non'],
    correct:0,
    explanation:`\\(${m1} = ${k1} \\times ${a1}\\) : oui, \\(${m1}\\) est bien multiple de \\(${a1}\\).`
  });

  // Q2 — Parité
  const parityQs = [
    {q:`La somme de deux nombres impairs est-elle toujours impaire&nbsp;?`,choices:['Oui','Non'],correct:1,
      explanation:`Non : impair + impair = pair. Par exemple \\(3+5=8\\). En effet \\((2k+1)+(2\\ell+1)=2(k+\\ell+1)\\).`},
    {q:`Le carré d'un entier impair est-il toujours impair&nbsp;?`,choices:['Oui','Non'],correct:0,
      explanation:`Oui (démonstration au programme) : si \\(n=2k+1\\), alors \\(n^2=4k^2+4k+1=2(2k^2+2k)+1\\), qui est impair.`},
    {q:`Le produit de deux entiers pairs est-il toujours pair&nbsp;?`,choices:['Oui','Non'],correct:0,
      explanation:`Oui : \\(2k \\times 2\\ell = 4k\\ell = 2(2k\\ell)\\) est bien pair.`},
    {q:`Un entier pair peut-il être premier&nbsp;?`,choices:['Oui, seulement 2','Non, jamais'],correct:0,
      explanation:`Oui : \\(2\\) est pair et premier. C'est le seul entier pair premier, car tout pair \\(>2\\) est divisible par 2.`},
  ];
  qs.push(parityQs[Math.floor(Math.random()*parityQs.length)]);

  // Q3 — PGCD et fraction irréductible
  const fracPairs = [[6,9],[10,15],[12,18],[8,12],[15,25],[14,21]];
  const [fp, fq] = fracPairs[Math.floor(Math.random()*fracPairs.length)];
  const fg = gcd(fp, fq);
  const fpr = fp/fg, fqr = fq/fg;
  const wrongNum = fp/(fg>1?1:2)||fp;
  qs.push({
    q:`Quelle est la forme irréductible de \\(\\dfrac{${fp}}{${fq}}\\)&nbsp;?`,
    choices:[`\\(\\dfrac{${fpr}}{${fqr}}\\)`, `\\(\\dfrac{${fp}}{${fq}}\\)`, `\\(\\dfrac{${fpr+1}}{${fqr}}\\)`],
    correct:0,
    explanation:`\\(\\pgcd(${fp},${fq})=${fg}\\) donc \\(\\dfrac{${fp}}{${fq}}=\\dfrac{${fp}÷${fg}}{${fq}÷${fg}}=\\dfrac{${fpr}}{${fqr}}\\).`
  });

  // Q4 — Nombre premier
  const primeTests = [
    {n:17,prime:true},{n:21,prime:false},{n:29,prime:true},{n:49,prime:false},{n:37,prime:true},{n:51,prime:false},{n:2,prime:true},{n:91,prime:false}
  ];
  const pt = primeTests[Math.floor(Math.random()*primeTests.length)];
  qs.push({
    q:`\\(${pt.n}\\) est-il un nombre premier&nbsp;?`,
    choices:['Oui','Non'],
    correct: pt.prime ? 0 : 1,
    explanation: pt.prime
      ? `Oui, \\(${pt.n}\\) est premier : ses seuls diviseurs sont 1 et \\(${pt.n}\\).`
      : `Non, \\(${pt.n}\\) n'est pas premier : ${factorizeN(pt.n).map(([p,e])=>e>1?`${p}^${e}`:`${p}`).join(' × ')} (diviseurs non triviaux existent).`
  });

  // Q5 — Somme de multiples
  const smBase = [3,4,5,6][Math.floor(Math.random()*4)];
  const k5a = Math.floor(Math.random()*5)+1, k5b = Math.floor(Math.random()*5)+1;
  const m5a = smBase*k5a, m5b = smBase*k5b, sum5 = m5a+m5b;
  qs.push({
    q:`Sachant que \\(${m5a}\\) et \\(${m5b}\\) sont tous les deux multiples de \\(${smBase}\\), que peut-on dire de \\(${m5a}+${m5b}=${sum5}\\)&nbsp;?`,
    choices:[`C'est un multiple de \\(${smBase}\\)`,`Ce n'est pas forcément un multiple de \\(${smBase}\\)`,`C'est un nombre premier`],
    correct:0,
    explanation:`Par la propriété : la somme de deux multiples de \\(${smBase}\\) est multiple de \\(${smBase}\\). Ici \\(${sum5} = ${sum5/smBase} \\times ${smBase}\\).`
  });

  // Q6 — Plus grand multiple
  const pgmA = [3,4,5,6,7][Math.floor(Math.random()*5)];
  const pgmB = Math.floor(Math.random()*40)+20;
  const pgmQ = Math.floor(pgmB/pgmA), pgmM = pgmQ*pgmA;
  qs.push({
    q:`Quel est le plus grand multiple de \\(${pgmA}\\) inférieur ou égal à \\(${pgmB}\\)&nbsp;?`,
    choices:[String(pgmM), String(pgmM+pgmA), String(pgmM-pgmA)],
    correct:0,
    explanation:`\\(\\lfloor ${pgmB} \\div ${pgmA} \\rfloor = ${pgmQ}\\) donc le plus grand multiple cherché est \\(${pgmQ} \\times ${pgmA} = ${pgmM}\\).`
  });

  // Shuffle
  return qs.map(q=>{
    const idx = q.choices.map((c,i)=>({c,i}));
    for(let i=idx.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]];}
    return {...q, choices:idx.map(it=>it.c), correct:idx.findIndex(it=>it.i===q.correct)};
  });
}

function renderQ(q, idx) {
  qcmTotal++; updateScore();
  const card = document.createElement('div');
  card.className = 'qcm-q-card';
  const qEl = document.createElement('div');
  qEl.className = 'qcm-q';
  qEl.innerHTML = `<strong>${idx+1}.</strong> ${q.q}`;
  card.appendChild(qEl);
  const choices = document.createElement('div');
  choices.className = 'qcm-choices';
  q.choices.forEach((c,ci)=>{
    const btn=document.createElement('button');
    btn.className='qcm-choice'; btn.innerHTML=c;
    btn.onclick=()=>answerQ(ci,q,card,choices);
    choices.appendChild(btn);
  });
  card.appendChild(choices);
  return card;
}

function answerQ(chosen,q,card,choices) {
  const btns=choices.querySelectorAll('.qcm-choice');
  btns.forEach(b=>b.disabled=true);
  const ok=chosen===q.correct;
  btns[chosen].classList.add(ok?'correct':'wrong');
  if(!ok) btns[q.correct].classList.add('correct');
  card.classList.add(ok?'answered-ok':'answered-ko');
  if(ok) qcmScore++;
  updateScore();
  const exp=document.createElement('div');
  exp.className='qcm-expl';
  exp.innerHTML=(ok?'✓ ':'✗ ')+q.explanation;
  card.appendChild(exp);
  rk(exp);
}

// Resize
window.addEventListener('resize', drawMultGrid);