// Crisp 16:9 midnight-navy engineering illustrations for concepts that hit image quota.
// eslint-disable-next-line react-refresh/only-export-components
export const SVG_ART_KEYS = new Set([
  'https-ssl',
  'dns-dhcp',
  'firewall-dmz',
  'security-hardening',
  'network-automation',
]);

export default function ConceptArtworkSvg({ artKey, className = 'w-full h-full block' }) {
  if (artKey === 'https-ssl') {
    return (
      <svg viewBox="0 0 640 360" className={className} role="img" aria-label="Ilustrasi terowong disulitkan HTTPS SSL/TLS antara pelayar dan pelayan">
        <defs>
          <radialGradient id="ssl-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0b1224" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ssl-tunnel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#34d399" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="ssl-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill="#0b1224" />
        <rect width="640" height="360" fill="url(#ssl-glow)" />
        {/* Browser window */}
        <rect x="44" y="102" width="150" height="156" rx="14" fill="#131e38" stroke="#38bdf8" strokeWidth="2.5" />
        <rect x="44" y="102" width="150" height="30" rx="14" fill="#1e2d52" />
        <circle cx="66" cy="117" r="4.5" fill="#fb7185" />
        <circle cx="82" cy="117" r="4.5" fill="#fbbf24" />
        <circle cx="98" cy="117" r="4.5" fill="#34d399" />
        <rect x="62" y="150" width="114" height="16" rx="5" fill="#0f2342" stroke="#38bdf8" strokeOpacity="0.6" />
        <rect x="62" y="178" width="90" height="10" rx="4" fill="#334155" />
        <rect x="62" y="196" width="110" height="10" rx="4" fill="#334155" />
        <rect x="62" y="214" width="76" height="24" rx="6" fill="#0ea5e9" fillOpacity="0.35" stroke="#38bdf8" />
        {/* Encrypted tunnel */}
        <rect x="194" y="138" width="252" height="84" rx="12" fill="url(#ssl-tunnel)" stroke="#34d399" strokeWidth="2" strokeDasharray="8 5" />
        <line x1="210" y1="180" x2="278" y2="180" stroke="#6ee7b7" strokeWidth="3" strokeLinecap="round" />
        <line x1="362" y1="180" x2="430" y2="180" stroke="#6ee7b7" strokeWidth="3" strokeLinecap="round" />
        {/* Shield & Padlock */}
        <path d="M320 96 L372 116 L364 196 C360 226 340 246 320 258 C300 246 280 226 276 196 L268 116 Z" fill="#064e3b" stroke="#34d399" strokeWidth="3" />
        <path d="M304 166 V152 C304 140 336 140 336 152 V166" fill="none" stroke="url(#ssl-gold)" strokeWidth="6" strokeLinecap="round" />
        <rect x="296" y="164" width="48" height="40" rx="8" fill="url(#ssl-gold)" />
        <circle cx="320" cy="182" r="5" fill="#451a03" />
        <rect x="318" y="185" width="4" height="9" rx="2" fill="#451a03" />
        {/* Linux server rack */}
        <rect x="446" y="88" width="150" height="184" rx="14" fill="#131e38" stroke="#818cf8" strokeWidth="2.5" />
        {[110, 152, 194, 232].map((y, i) => (
          <g key={y}>
            <rect x="464" y={y} width="114" height="28" rx="6" fill="#1e293b" stroke={i === 0 ? '#34d399' : '#475569'} strokeWidth="1.5" />
            <circle cx="480" cy={y + 14} r="4" fill={i === 0 ? '#34d399' : '#38bdf8'} />
            <circle cx="494" cy={y + 14} r="4" fill="#818cf8" />
            <rect x="514" y={y + 10} width="50" height="8" rx="3" fill="#334155" />
          </g>
        ))}
        <text x="119" y="290" textAnchor="middle" fill="#bae6fd" fontSize="14" fontWeight="700">Klien (Browser)</text>
        <text x="320" y="290" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="700">Terowong TLS · Port 443</text>
        <text x="521" y="298" textAnchor="middle" fill="#c7d2fe" fontSize="14" fontWeight="700">Web Server</text>
      </svg>
    );
  }

  if (artKey === 'dns-dhcp') {
    return (
      <svg viewBox="0 0 640 360" className={className} role="img" aria-label="Ilustrasi pelayan DNS menterjemah domain dan DHCP memberi alamat IP automatik">
        <defs>
          <radialGradient id="dns-glow" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0b1224" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="#0b1224" />
        <rect width="640" height="360" fill="url(#dns-glow)" />
        {/* Globe (DNS) */}
        <circle cx="144" cy="148" r="66" fill="#0f2342" stroke="#38bdf8" strokeWidth="2.8" />
        <ellipse cx="144" cy="148" rx="30" ry="66" fill="none" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1.8" />
        <line x1="78" y1="148" x2="210" y2="148" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1.8" />
        <line x1="90" y1="114" x2="198" y2="114" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="1.5" />
        <line x1="90" y1="182" x2="198" y2="182" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="1.5" />
        <text x="144" y="242" textAnchor="middle" fill="#7dd3fc" fontSize="14" fontWeight="700">DNS (Port 53)</text>
        {/* Central Server */}
        <rect x="256" y="78" width="128" height="148" rx="14" fill="#172042" stroke="#818cf8" strokeWidth="2.5" />
        {[98, 132, 166].map((y) => (
          <g key={y}>
            <rect x="272" y={y} width="96" height="24" rx="5" fill="#0f172a" stroke="#6366f1" strokeWidth="1.4" />
            <circle cx="286" cy={y + 12} r="3.5" fill="#34d399" />
            <rect x="300" y={y + 9} width="56" height="6" rx="3" fill="#38bdf8" fillOpacity="0.5" />
          </g>
        ))}
        <text x="320" y="254" textAnchor="middle" fill="#c7d2fe" fontSize="13.5" fontWeight="700">BIND9 · ISC DHCP</text>
        {/* Client PCs */}
        {[72, 152, 232].map((y, idx) => (
          <g key={y}>
            <line x1="384" y1="152" x2="466" y2={y + 24} stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="5 4" />
            <rect x="466" y={y} width="124" height="48" rx="10" fill="#131e38" stroke={idx === 1 ? '#34d399' : '#38bdf8'} strokeWidth="2" />
            <rect x="480" y={y + 11} width="52" height="10" rx="3" fill={idx === 1 ? '#34d399' : '#38bdf8'} fillOpacity="0.6" />
            <rect x="480" y={y + 27} width="94" height="8" rx="3" fill="#334155" />
            <rect x="418" y={y + 4 + (idx === 0 ? 18 : idx === 2 ? -10 : 6)} width="38" height="18" rx="5" fill="#064e3b" stroke="#34d399" strokeWidth="1.2" />
            <text x="437" y={y + 17 + (idx === 0 ? 18 : idx === 2 ? -10 : 6)} textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="800">IP</text>
          </g>
        ))}
        <line x1="210" y1="148" x2="256" y2="148" stroke="#38bdf8" strokeWidth="3" />
        <text x="528" y="310" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="700">Klien (DORA Auto IP)</text>
      </svg>
    );
  }

  if (artKey === 'firewall-dmz') {
    return (
      <svg viewBox="0 0 640 360" className={className} role="img" aria-label="Ilustrasi firewall menyekat serangan dari internet dan mengasingkan zon DMZ serta LAN">
        <defs>
          <radialGradient id="fw-glow" cx="35%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0b1224" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="#0b1224" />
        <rect width="640" height="360" fill="url(#fw-glow)" />
        {/* Internet cloud */}
        <path d="M58 198 C44 198 34 186 34 172 C34 156 46 144 62 144 C66 122 86 108 108 108 C134 108 156 126 158 150 C172 152 182 164 182 178 C182 190 172 198 158 198 Z" fill="#1e1b2e" stroke="#fb7185" strokeWidth="2.5" />
        <text x="108" y="232" textAnchor="middle" fill="#fda4af" fontSize="13.5" fontWeight="700">Internet</text>
        {/* Attack arrows blocked */}
        <line x1="176" y1="154" x2="218" y2="154" stroke="#fb7185" strokeWidth="3.2" />
        <line x1="176" y1="184" x2="218" y2="184" stroke="#fb7185" strokeWidth="3.2" />
        {/* Firewall 1 wall */}
        <rect x="224" y="84" width="44" height="176" rx="8" fill="#7c2d12" stroke="#fb923c" strokeWidth="2.8" />
        {[106, 134, 162, 190, 218].map((y) => (
          <line key={y} x1="224" y1={y} x2="268" y2={y} stroke="#fdba74" strokeWidth="1.5" strokeOpacity="0.65" />
        ))}
        <text x="246" y="286" textAnchor="middle" fill="#fdba74" fontSize="13" fontWeight="700">FW 1</text>
        {/* DMZ */}
        <rect x="304" y="96" width="118" height="152" rx="14" fill="#0f2342" stroke="#38bdf8" strokeWidth="2.4" />
        <rect x="326" y="122" width="74" height="28" rx="6" fill="#1e3a5f" stroke="#38bdf8" />
        <rect x="326" y="162" width="74" height="28" rx="6" fill="#1e3a5f" stroke="#38bdf8" />
        <rect x="326" y="202" width="74" height="28" rx="6" fill="#1e3a5f" stroke="#38bdf8" />
        <text x="363" y="286" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="700">Zon DMZ</text>
        <line x1="268" y1="172" x2="304" y2="172" stroke="#38bdf8" strokeWidth="3" />
        {/* Firewall 2 wall */}
        <rect x="454" y="106" width="32" height="132" rx="7" fill="#7c2d12" stroke="#fbbf24" strokeWidth="2.4" />
        <line x1="422" y1="172" x2="454" y2="172" stroke="#fbbf24" strokeWidth="3" />
        <text x="470" y="286" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="700">FW 2</text>
        {/* Internal LAN */}
        <rect x="516" y="96" width="90" height="152" rx="14" fill="#064e3b" fillOpacity="0.6" stroke="#34d399" strokeWidth="2.4" />
        <circle cx="561" cy="142" r="18" fill="#059669" />
        <circle cx="561" cy="202" r="18" fill="#059669" />
        <line x1="486" y1="172" x2="516" y2="172" stroke="#34d399" strokeWidth="3" />
        <text x="561" y="286" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="700">LAN</text>
      </svg>
    );
  }

  if (artKey === 'security-hardening') {
    return (
      <svg viewBox="0 0 640 360" className={className} role="img" aria-label="Ilustrasi perisai keselamatan berlapis melindungi pelayan teras">
        <defs>
          <radialGradient id="sh-glow" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0b1224" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="#0b1224" />
        <rect width="640" height="360" fill="url(#sh-glow)" />
        {/* Concentric defense rings */}
        <circle cx="320" cy="176" r="134" fill="none" stroke="#8b5cf6" strokeOpacity="0.45" strokeWidth="2.5" strokeDasharray="10 6" />
        <circle cx="320" cy="176" r="102" fill="none" stroke="#38bdf8" strokeOpacity="0.65" strokeWidth="2.5" />
        <circle cx="320" cy="176" r="72" fill="#0f2342" stroke="#34d399" strokeWidth="3" />
        {/* Core shield */}
        <path d="M320 120 L364 136 L358 192 C354 214 338 228 320 238 C302 228 286 214 282 192 L276 136 Z" fill="#065f46" stroke="#34d399" strokeWidth="2.5" />
        <path d="M308 176 L317 185 L336 164" fill="none" stroke="#fde047" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Orbit labels */}
        <rect x="74" y="92" width="114" height="30" rx="8" fill="#1e1b4b" stroke="#a78bfa" />
        <text x="131" y="112" textAnchor="middle" fill="#e9d5ff" fontSize="12.5" fontWeight="700">Manusia (2FA)</text>
        <rect x="452" y="92" width="114" height="30" rx="8" fill="#0f2342" stroke="#38bdf8" />
        <text x="509" y="112" textAnchor="middle" fill="#bae6fd" fontSize="12.5" fontWeight="700">Proses &amp; Audit</text>
        <rect x="74" y="232" width="114" height="30" rx="8" fill="#064e3b" stroke="#34d399" />
        <text x="131" y="252" textAnchor="middle" fill="#a7f3d0" fontSize="12.5" fontWeight="700">Patch &amp; RBAC</text>
        <rect x="452" y="232" width="114" height="30" rx="8" fill="#451a03" stroke="#fbbf24" />
        <text x="509" y="252" textAnchor="middle" fill="#fde68a" fontSize="12.5" fontWeight="700">CIA + Backup</text>
      </svg>
    );
  }

  // network-automation
  return (
    <svg viewBox="0 0 640 360" className={className} role="img" aria-label="Ilustrasi automasi rangkaian dari skrip Python dan Ansible ke banyak suis serentak">
      <defs>
        <radialGradient id="na-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#0b1224" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill="#0b1224" />
      <rect width="640" height="360" fill="url(#na-glow)" />
      {/* Code workstation */}
      <rect x="44" y="96" width="166" height="148" rx="14" fill="#111b33" stroke="#38bdf8" strokeWidth="2.5" />
      <rect x="44" y="96" width="166" height="28" rx="14" fill="#1e2d52" />
      <rect x="64" y="142" width="96" height="10" rx="4" fill="#38bdf8" />
      <rect x="78" y="162" width="110" height="10" rx="4" fill="#a78bfa" />
      <rect x="78" y="182" width="84" height="10" rx="4" fill="#34d399" />
      <rect x="64" y="202" width="118" height="10" rx="4" fill="#fbbf24" />
      <text x="127" y="274" textAnchor="middle" fill="#bae6fd" fontSize="13.5" fontWeight="700">Python / Ansible</text>
      {/* Automation gear hub */}
      <circle cx="320" cy="170" r="48" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="3" strokeDasharray="10 6" />
      <circle cx="320" cy="170" r="24" fill="#0f2342" stroke="#38bdf8" strokeWidth="2.5" />
      <text x="320" y="175" textAnchor="middle" fill="#e0f2fe" fontSize="11.5" fontWeight="800">API</text>
      <line x1="210" y1="170" x2="272" y2="170" stroke="#a78bfa" strokeWidth="3" />
      {/* Fleet of devices */}
      {[78, 152, 226].map((y, idx) => (
        <g key={y}>
          <line x1="368" y1="170" x2="452" y2={y + 24} stroke="#34d399" strokeWidth="2.5" />
          <rect x="452" y={y} width="144" height="48" rx="10" fill="#131e38" stroke="#34d399" strokeWidth="2.2" />
          <circle cx="472" cy={y + 24} r="5" fill="#34d399" />
          <circle cx="488" cy={y + 24} r="5" fill="#38bdf8" />
          <rect x="506" y={y + 18} width="72" height="12" rx="4" fill="#1e293b" />
          <text x="542" y={y + 28} textAnchor="middle" fill="#6ee7b7" fontSize="9" fontWeight="700">
            {idx === 0 ? 'SWITCH' : idx === 1 ? 'ROUTER' : 'SERVER'}
          </text>
        </g>
      ))}
      <text x="524" y="308" textAnchor="middle" fill="#6ee7b7" fontSize="13.5" fontWeight="700">Push Serentak (SSH/YAML)</text>
    </svg>
  );
}
