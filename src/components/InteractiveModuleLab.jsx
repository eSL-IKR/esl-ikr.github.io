import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  Award,
  Cable,
  CheckCircle,
  ClipboardCheck,
  DatabaseBackup,
  FileText,
  Flame,
  Gauge,
  GitBranch,
  Globe,
  HardDrive,
  HelpCircle,
  KeyRound,
  Layers,
  Lock,
  Maximize2,
  Minimize2,
  Network,
  Plug,
  Radio,
  RotateCcw,
  Router,
  Scale,
  Server,
  Share2,
  Shield,
  ShieldCheck,
  Target,
  Terminal,
  Wifi,
  Workflow,
  XCircle,
  Zap,
} from 'lucide-react';
import FiberAnatomyLab from './FiberAnatomyLab';

const MODULE_LABS = {
  IKR3043: {
    eyebrow: 'Anatomi Rak 19 Inci',
    title: 'Susunan Peranti Dalam Rak Pelayan',
    subtitle: 'Dari bahagian atas ke tapak rak. Lerai untuk faham posisi U dan aliran udara.',
    layers: [
      { id: 'patch', short: 'Patch Panel', tag: 'Atas (Bahagian Kabel)', color: '#38bdf8', icon: Cable, role: 'Tempat sambungan hujung kabel dari dinding sebelum dihubungkan ke port suis guna kabel pendek.', clue: 'Berada paling atas untuk kemaskan semua kabel dari siling atau lantai.' },
      { id: 'switch', short: 'Suis Lapisan 2', tag: 'Tengah Atas', color: '#22d3ee', icon: Network, role: 'Hubungkan PC, pencetak dan AP dalam LAN berdasarkan alamat MAC.', clue: 'Banyak port RJ45 di bawah patch panel untuk agihan LAN.' },
      { id: 'router', short: 'Router & Firewall', tag: 'Tengah', color: '#a855f7', icon: Router, role: 'Halakan trafik antara subnet dan tapis paket bahaya dari WAN/internet.', clue: 'Mengawal laluan ke internet dan keselamatan perimeter.' },
      { id: 'server', short: 'Pelayan (Server)', tag: 'Tengah Bawah', color: '#34d399', icon: Server, role: 'Jalankan servis rangkaian, fail kongsi dan VM dengan aliran udara hadapan ke belakang.', clue: 'Peranti besar dan agak berat yang menyimpan servis serta data.' },
      { id: 'ups', short: 'UPS Berat (Bawah)', tag: 'Tapak Rak', color: '#f59e0b', icon: Zap, role: 'Bateri sandaran diletak paling bawah supaya rak stabil dan tidak berat di atas.', clue: 'Unit paling berat berisi bateri, wajib berada di bahagian tapak.' },
    ],
  },
  IKR3053: {
    eyebrow: 'Seni Bina Wi-Fi',
    title: 'Lapisan Rangkaian Wi-Fi & EAP',
    subtitle: 'Bezakan jalur frekuensi, kawalan kuasa antena dan pengesahan pengguna.',
    layers: [
      { id: 'b24', short: 'Jalur 2.4 GHz', tag: 'Saluran 1, 6, 11', color: '#f59e0b', icon: Radio, role: 'Tembus dinding lebih jauh tetapi kelajuan sederhana dan mudah sesak.', clue: 'Hanya 3 saluran tidak bertindih dan tahan dinding tebal.' },
      { id: 'b5', short: 'Jalur 5 GHz', tag: 'Laju & Kurang Sesak', color: '#22d3ee', icon: Wifi, role: 'Menyokong jalur lebar tinggi di makmal padat tetapi jarak lebih pendek.', clue: 'Lebih pantas daripada 2.4 GHz tetapi cepat lemah di sebalik dinding.' },
      { id: 'tx', short: 'Antena & Kuasa Tx', tag: 'Kawalan Isyarat', color: '#34d399', icon: Gauge, role: 'Arah antena dan aras Tx Power elak dead zone serta gangguan AP jiran.', clue: 'Tetapan fizikal dan kuasa pancaran untuk mengimbangi liputan.' },
      { id: 'eap', short: 'EAP 802.1X + RADIUS', tag: 'Pengesahan Individu', color: '#a855f7', icon: KeyRound, role: 'Setiap pengguna log masuk dengan akaun sendiri yang disahkan server RADIUS.', clue: 'Keselamatan Enterprise yang menggantikan kata laluan berkongsi.' },
    ],
  },
  IKR3082: {
    eyebrow: 'Dokumentasi Rangkaian',
    title: 'Pakej Rekod & Pelabelan Tapak',
    subtitle: 'Empat komponen wajib supaya kerosakan boleh dikesan pantas.',
    layers: [
      { id: 'fiz', short: 'Topologi Fizikal', tag: 'Lokasi & Laluan Kabel', color: '#34d399', icon: Cable, role: 'Menunjukkan kedudukan sebenar rak, suis, panjang kabel dan port dinding.', clue: 'Membantu juruteknik mencari kabel sebenar di tapak kerja.' },
      { id: 'log', short: 'Topologi Logikal', tag: 'IP, Subnet & VLAN', color: '#38bdf8', icon: Globe, role: 'Memaparkan alamat IP, VLAN ID, gateway dan arah trafik logik.', clue: 'Kekal sama walaupun kedudukan fizikal rak dipindahkan.' },
      { id: 'lbl', short: 'Label Port Piawai', tag: 'SW1-G0/1 ke PP1-P04', color: '#f59e0b', icon: FileText, role: 'Format label seragam pada kedua-dua hujung kabel dan patch panel.', clue: 'Membolehkan port dipadankan tanpa meneka atau menarik kabel.' },
      { id: 'aud', short: 'Log Perubahan & Backup', tag: 'Rekod Audit', color: '#a855f7', icon: ClipboardCheck, role: 'Catat setiap perubahan konfigurasi, tarikh firmware dan fail sandaran.', clue: 'Menyimpan sejarah kerja serta sandaran konfigurasi peranti.' },
    ],
  },
  IKR3063: {
    eyebrow: 'Ethernet Switching',
    title: 'Seni Bina Suis, VLAN & Keselamatan',
    subtitle: 'Dari port PC hingga kawalan gelung dan sekatan alamat MAC.',
    layers: [
      { id: 'acc', short: 'Access Port', tag: '1 VLAN (PC / AP)', color: '#34d399', icon: Cable, role: 'Sambung terus ke peranti pengguna akhir tanpa tag 802.1Q.', clue: 'Hanya membawa satu VLAN menuju PC, pencetak atau telefon IP.' },
      { id: 'trk', short: 'Trunk Port', tag: 'IEEE 802.1Q', color: '#a855f7', icon: GitBranch, role: 'Bawa trafik banyak VLAN serentak antara suis atau ke router.', clue: 'Meletakkan tag 802.1Q dan menyambung antara suis dengan suis.' },
      { id: 'ivr', short: 'Inter-VLAN Routing', tag: 'ROAS / SVI', color: '#38bdf8', icon: Router, role: 'Membolehkan komunikasi antara VLAN berbeza melalui Router atau suis L3.', clue: 'Tanpa komponen ini, VLAN 10 tidak dapat berhubung dengan VLAN 20.' },
      { id: 'stp', short: 'STP & Port Security', tag: 'Anti Gelung & MAC', color: '#f59e0b', icon: Lock, role: 'STP sekat broadcast storm manakala Port Security hadkan MAC pada port.', clue: 'Dua mekanisme kestabilan dan keselamatan utama pada suis.' },
    ],
  },
  IKR3073: {
    eyebrow: 'Keutamaan Laluan',
    title: 'Tangga Administrative Distance (AD)',
    subtitle: 'Semakin rendah nilai AD, semakin diutamakan oleh router dalam jadual laluan.',
    layers: [
      { id: 'conn', short: 'Connected (AD 0)', tag: 'Keutamaan Tertinggi', color: '#34d399', icon: Cable, role: 'Subnet yang bersambung terus pada antaramuka router. Nilai AD paling rendah.', clue: 'Laluan paling dipercayai kerana kabel bersambung terus ke router.' },
      { id: 'stat', short: 'Static Route (AD 1)', tag: 'Manual Pentadbir', color: '#38bdf8', icon: Lock, role: 'Laluan yang ditaip manual oleh pentadbir. Ringan dan tepat untuk rangkaian kecil.', clue: 'Lebih utama daripada OSPF dan RIP tetapi ditaip secara manual.' },
      { id: 'ospf', short: 'OSPF (AD 110)', tag: 'Dinamik Link-State', color: '#a855f7', icon: Scale, role: 'Protokol dinamik berskala besar yang mengira laluan terpantas secara automatik.', clue: 'Protokol dinamik piawai dengan nilai AD 110.' },
      { id: 'rip', short: 'RIP (AD 120)', tag: 'Dinamik Kira Lompatan', color: '#f59e0b', icon: Activity, role: 'Protokol lama yang pilih laluan ikut bilangan lompatan router (hop count). Nilai AD lebih tinggi daripada OSPF.', clue: 'Keutamaan paling rendah antara keempat-empat laluan ini.' },
    ],
  },
  IKR3093: {
    eyebrow: 'Tindanan Pelayan',
    title: 'Lapisan Server, RAID & Virtualisasi',
    subtitle: 'Dari perkakasan asas di bawah hingga beberapa mesin maya (VM) di atas.',
    layers: [
      { id: 'vm', short: 'Mesin Maya (VM)', tag: 'Lapisan Atas', color: '#a855f7', icon: Layers, role: 'Beberapa OS pelayan berbeza berjalan serentak dalam satu hos fizikal.', clue: 'Lapisan paling atas tempat OS tetamu dan aplikasi dijalankan.' },
      { id: 'hyp', short: 'Hypervisor Type 1', tag: 'ESXi / Proxmox VE', color: '#38bdf8', icon: Server, role: 'Dipasang terus atas perkakasan server untuk agih CPU, RAM dan rangkaian kepada mesin maya.', clue: 'Perisian dipasang terus atas perkakasan (bare-metal) di bawah mesin maya.' },
      { id: 'raid', short: 'Storan RAID 1 / 5', tag: 'Tahan Rosak Cakera', color: '#34d399', icon: HardDrive, role: 'Salinan kembar atau data pemulihan (pariti) lindungi fail jika satu cakera rosak. Backup tetap wajib.', clue: 'Gabungan cakera untuk sandaran automatik sebelum OS dipasang.' },
      { id: 'hw', short: 'Perkakasan & Dual PSU', tag: 'Lapisan Tapak', color: '#f59e0b', icon: Zap, role: 'Casisi pelayan, kipas penyejuk dan dua bekalan kuasa untuk operasi 24/7.', clue: 'Komponen fizikal paling bawah yang membekalkan kuasa dan pemprosesan.' },
    ],
  },
  IKR3103: {
    eyebrow: 'Servis Linux & IP Auto',
    title: 'Aliran 4 Langkah DHCP (DORA)',
    subtitle: 'Susunan mesej antara klien dengan server DHCP untuk mendapatkan alamat IP.',
    layers: [
      { id: 'd', short: '1. Discover', tag: 'Broadcast Klien', color: '#38bdf8', icon: Radio, role: 'Klien menghantar broadcast mencari server DHCP dalam rangkaian tempatan.', clue: 'Langkah pertama: klien mencari server yang boleh beri IP.' },
      { id: 'o', short: '2. Offer', tag: 'Tawar IP (Server)', color: '#a855f7', icon: Share2, role: 'Server DHCP membalas dengan tawaran alamat IP, mask dan gateway.', clue: 'Langkah kedua: server menawarkan satu alamat IP kosong.' },
      { id: 'r', short: '3. Request', tag: 'Mohon Rasmi (Klien)', color: '#f59e0b', icon: ClipboardCheck, role: 'Klien memilih satu tawaran dan menghantar permohonan rasmi kepada server.', clue: 'Langkah ketiga: klien mengesahkan mahu menggunakan IP tersebut.' },
      { id: 'a', short: '4. Acknowledge', tag: 'Sah & Tempoh Sewa', color: '#34d399', icon: CheckCircle, role: 'Server mengesahkan sewaan IP beserta DNS dan tempoh lease.', clue: 'Langkah terakhir: IP sah digunakan oleh klien.' },
    ],
  },
  IKR3113: {
    eyebrow: 'Pemantauan & Pemulihan',
    title: '4 Lapisan Kestabilan Pelayan',
    subtitle: 'Pantau kesihatan perkhidmatan, baca log ralat dan pastikan backup sedia.',
    layers: [
      { id: 'snmp', short: 'SNMP Manager & Agent', tag: 'Pantau Metrik', color: '#a855f7', icon: Activity, role: 'Kumpul maklumat CPU, RAM, port dan suhu dari semua peranti secara berpusat.', clue: 'Protokol pemantauan masa nyata antara pengurus dengan agen.' },
      { id: 'log', short: 'Log Sistem (/var/log)', tag: 'Jejak Ralat', color: '#38bdf8', icon: FileText, role: 'Merekod login gagal, ralat servis dan aktiviti keselamatan untuk audit.', clue: 'Fail teks tempat juruteknik menyemak punca sesuatu ralat.' },
      { id: 'raid', short: 'Storan RAID Pariti', tag: 'Tahan Kerosakan Disk', color: '#f59e0b', icon: HardDrive, role: 'Pastikan server terus beroperasi bila satu cakera fizikal rosak.', clue: 'Perlindungan perkakasan cakera, tetapi bukan pengganti backup.' },
      { id: 'bak', short: 'Backup Luar Tapak', tag: 'Pemulihan Bencana', color: '#34d399', icon: DatabaseBackup, role: 'Salinan luar tapak atau cloud melindungi data daripada ransomware dan kebakaran.', clue: 'Lapisan terakhir untuk memulihkan fail jika server hilang atau rosak teruk.' },
    ],
  },
  IKR3122: {
    eyebrow: 'Site Survey Wi-Fi',
    title: 'Zon Kekuatan Isyarat (Heatmap dBm)',
    subtitle: 'Lebih dekat nilai kepada 0 dBm, lebih kuat isyarat tanpa wayar.',
    layers: [
      { id: 'z1', short: '-50 dBm (Sangat Kuat)', tag: 'Berhampiran AP', color: '#34d399', icon: Wifi, role: 'Isyarat optimum di kawasan terbuka atau tepat di bawah Access Point.', clue: 'Nilai paling hampir dengan 0, biasanya hijau terang pada heatmap.' },
      { id: 'z2', short: '-65 dBm (Baik)', tag: 'Sasaran Optimum', color: '#38bdf8', icon: CheckCircle, role: 'Sesuai untuk panggilan suara VoWi-Fi, video kelas dan kerja pejabat.', clue: 'Aras reka bentuk standard yang stabil untuk kegunaan harian.' },
      { id: 'z3', short: '-75 dBm (Lemah)', tag: 'Pinggir Liputan', color: '#f59e0b', icon: Gauge, role: 'Kelajuan menurun dan sambungan mudah tersekat bila ramai pengguna.', clue: 'Kawasan peralihan yang biasanya perlukan penalaan atau AP tambahan.' },
      { id: 'z4', short: '-85 dBm (Dead Zone)', tag: 'Perlu AP Tambahan', color: '#fb7185', icon: XCircle, role: 'Isyarat terlalu lemah di sebalik dinding konkrit atau besi. Sambungan kerap putus.', clue: 'Zon paling jauh atau terhalang yang wajib dibaiki dalam pelan survey.' },
    ],
  },
  IKR3133: {
    eyebrow: 'Keselamatan Perimeter',
    title: 'Zon Firewall, DMZ & LAN Dalaman',
    subtitle: 'Asingkan pelayan awam daripada rangkaian sensitif menggunakan firewall.',
    layers: [
      { id: 'inet', short: 'Internet (Untrusted)', tag: 'Zon Luar', color: '#fb7185', icon: Globe, role: 'Sumber trafik awam yang tidak boleh dipercayai secara langsung.', clue: 'Zon paling luar tempat datangnya pengguna awam dan ancaman.' },
      { id: 'fw', short: 'Perimeter Firewall', tag: 'Penapis Polisi & ACL', color: '#f59e0b', icon: Flame, role: 'Semak setiap paket ikut peraturan ACL, NAT dan inspection sebelum benarkan masuk.', clue: 'Pintu kawalan utama yang memisahkan zon luar, DMZ dan LAN.' },
      { id: 'dmz', short: 'Zon DMZ', tag: 'Web & Mail Awam', color: '#a855f7', icon: Server, role: 'Menempatkan pelayan yang perlu dicapai dari internet tanpa membuka LAN dalaman.', clue: 'Zon penampan untuk web server awam.' },
      { id: 'lan', short: 'LAN Dalaman (Trusted)', tag: 'Staf & Pangkalan Data', color: '#34d399', icon: ShieldCheck, role: 'Rangkaian paling sensitif yang dilindungi sepenuhnya daripada akses luar terus.', clue: 'Zon paling dipercayai tempat PC staf dan data penting berada.' },
    ],
  },
  IKR3143: {
    eyebrow: 'Prinsip Keselamatan',
    title: '5 Rukun Keselamatan Rangkaian',
    subtitle: 'Lima teras wajib untuk melindungi data, sistem dan akaun pengguna.',
    layers: [
      { id: 'c', short: 'Kerahsiaan', tag: 'Penyulitan & VPN', color: '#fb7185', icon: Lock, role: 'Data hanya boleh dibaca oleh pihak berhak menggunakan enkripsi dan VPN.', clue: 'Menghalang pihak tidak sah membaca kandungan data.' },
      { id: 'i', short: 'Integriti', tag: 'Hash & Tandatangan', color: '#34d399', icon: ShieldCheck, role: 'Memastikan data tidak diubah secara senyap semasa dihantar atau disimpan.', clue: 'Dikesan guna nilai hash atau tandatangan digital.' },
      { id: 'a', short: 'Ketersediaan', tag: 'Backup & Anti-DoS', color: '#f59e0b', icon: DatabaseBackup, role: 'Sistem dan data sentiasa boleh dicapai oleh pengguna sah bila diperlukan.', clue: 'Mengelakkan gangguan perkhidmatan akibat kerosakan atau serangan DoS.' },
      { id: 'au', short: 'Pengesahan', tag: '2FA / MFA & RBAC', color: '#38bdf8', icon: KeyRound, role: 'Membuktikan identiti pengguna sebenar sebelum memberi akses mengikut peranan.', clue: 'Melibatkan kata laluan, biometrik atau kod 2FA.' },
      { id: 'nr', short: 'Bukan Penafian', tag: 'Log Audit & Bukti', color: '#a855f7', icon: ClipboardCheck, role: 'Rekod bukti setiap tindakan supaya pelaku tak boleh menafikan perubahan yang dibuat.', clue: 'Jejak log audit yang tunjuk siapa melakukan sesuatu perubahan.' },
    ],
  },
  IKR3153: {
    eyebrow: 'Automasi Rangkaian',
    title: 'Saluran Kerja DevNet & Ansible',
    subtitle: 'Dari kawalan versi kod hingga penghantaran konfigurasi ke ratusan peranti.',
    layers: [
      { id: 'git', short: 'Git Repo', tag: 'Versi & Rollback', color: '#a855f7', icon: GitBranch, role: 'Simpan skrip dan fail YAML dengan sejarah perubahan supaya mudah undur jika ralat.', clue: 'Tempat menyimpan kod berversi dan menyemak sejarah perubahan.' },
      { id: 'py', short: 'Python / Ansible', tag: 'Skrip & Playbook', color: '#38bdf8', icon: Terminal, role: 'Jana dan laksanakan tugasan konfigurasi seragam tanpa menaip CLI satu per satu.', clue: 'Enjin automasi berasaskan skrip Python atau playbook YAML.' },
      { id: 'api', short: 'SSH / NETCONF / API', tag: 'Saluran Penghantaran', color: '#f59e0b', icon: Plug, role: 'Menghantar arahan terstruktur melalui SSH, RESTCONF atau API controller.', clue: 'Protokol perantaraan yang menghubungkan skrip ke peranti.' },
      { id: 'dev', short: 'Suis, Router & Firewall', tag: 'Sasaran Skala Besar', color: '#34d399', icon: Workflow, role: 'Puluhan atau ratusan peranti menerima polisi yang sama dalam beberapa saat.', clue: 'Peranti rangkaian sebenar yang menerima konfigurasi automatik.' },
    ],
  },
  IKR3163: {
    eyebrow: 'Pengalamatan & End Node',
    title: 'IPv4, VLSM, IPv6 & Hardening Nod',
    subtitle: 'Empat asas pengiraan rangkaian dan pengukuhan keselamatan peranti akhir.',
    layers: [
      { id: 'v4', short: 'IPv4 & Logik AND', tag: '32-bit Subnetting', color: '#38bdf8', icon: Network, role: 'Operasi AND antara alamat IP dan subnet mask menghasilkan Network Address.', clue: 'Menggunakan format 32-bit seperti 192.168.1.10/24.' },
      { id: 'vlsm', short: 'VLSM', tag: 'Jimat Ruang IP', color: '#a855f7', icon: Layers, role: 'Membahagi subnet mengikut saiz hos sebenar supaya tiada pembaziran alamat.', clue: 'Teknik memecah rangkaian kepada saiz subnet yang berbeza.' },
      { id: 'v6', short: 'IPv6 (128-bit)', tag: 'Tiada Broadcast', color: '#34d399', icon: Globe, role: 'Ruang alamat jauh lebih besar, guna multicast/anycast tanpa broadcast.', clue: 'Protokol generasi baharu 128-bit tanpa mesej broadcast.' },
      { id: 'hard', short: 'Hardening Nod Akhir', tag: 'Patch OS & Antivirus', color: '#f59e0b', icon: Shield, role: 'Kemas kini tampalan OS, aktifkan firewall hos dan uji L1 hingga L7 bila ralat.', clue: 'Langkah keselamatan pada PC atau peranti akhir pengguna.' },
    ],
  },
};

const PRAISE = ['Tepat sekali!', 'Mantap!', 'Betul! Teruskan.', 'Bagus, tepat!', 'Cemerlang!'];

const DOTS = [
  { x: -56, y: -34, color: '#38bdf8' },
  { x: -28, y: -52, color: '#fde047' },
  { x: 4, y: -58, color: '#a855f7' },
  { x: 34, y: -50, color: '#34d399' },
  { x: 56, y: -30, color: '#f59e0b' },
  { x: -46, y: 26, color: '#c084fc' },
  { x: 48, y: 24, color: '#22d3ee' },
];

function stableShuffle(layers) {
  if (layers.length <= 2) return layers;
  // Deterministic non-sequential order so students must read labels
  const order = layers.length === 5 ? [2, 4, 0, 3, 1] : [2, 0, 3, 1];
  return order.map((idx) => layers[idx]).filter(Boolean);
}

function GenericExplodeLab({ moduleCode, config }) {
  const reduced = useReducedMotion();
  const layers = config.layers;
  const [mode, setMode] = useState('explore'); // 'explore' | 'quiz'
  const [exploded, setExploded] = useState(false);
  const [selectedId, setSelectedId] = useState(layers[0].id);

  const [matched, setMatched] = useState({});
  const [targetId, setTargetId] = useState(layers[0].id);
  const [feedback, setFeedback] = useState(null);
  const [shakeId, setShakeId] = useState(null);

  const isQuiz = mode === 'quiz';
  const showExploded = isQuiz || exploded;
  const matchedCount = Object.keys(matched).length;
  const allSolved = matchedCount === layers.length;

  const selectedLayer = layers.find((l) => l.id === selectedId) || layers[0];
  const targetLayer = layers.find((l) => l.id === targetId) || layers[0];
  const chips = useMemo(() => stableShuffle(layers), [layers]);

  const spring = useMemo(
    () => (reduced ? { duration: 0.14 } : { type: 'spring', duration: 0.44, bounce: 0.18 }),
    [reduced],
  );
  const fastEase = useMemo(() => [0.23, 1, 0.32, 1], []);

  const switchMode = (next) => {
    setMode(next);
    setFeedback(null);
    setShakeId(null);
    if (next === 'quiz') {
      setExploded(true);
      const firstOpen = layers.find((l) => !matched[l.id]);
      if (firstOpen) setTargetId(firstOpen.id);
    }
  };

  const resetQuiz = () => {
    setMatched({});
    setTargetId(layers[0].id);
    setFeedback(null);
    setShakeId(null);
  };

  const handleAnswer = (choiceId) => {
    if (allSolved || matched[choiceId]) return;
    const chosen = layers.find((l) => l.id === choiceId);
    if (!chosen || !targetLayer) return;

    if (choiceId === targetLayer.id) {
      const nextMatched = { ...matched, [targetLayer.id]: true };
      const idx = layers.findIndex((l) => l.id === targetLayer.id);
      const praise = PRAISE[Object.keys(nextMatched).length - 1] || 'Tepat!';
      setMatched(nextMatched);
      setShakeId(null);
      setFeedback({
        type: 'ok',
        msg: `${praise} Blok ${idx + 1} ialah ${targetLayer.short}.`,
      });
      const nextOpen = layers.find((l) => !nextMatched[l.id]);
      if (nextOpen) setTargetId(nextOpen.id);
    } else {
      const idx = layers.findIndex((l) => l.id === targetLayer.id);
      setShakeId(choiceId);
      setFeedback({
        type: 'err',
        msg: `Belum tepat (${chosen.short}). Petunjuk Blok ${idx + 1}: ${targetLayer.clue}`,
      });
      window.setTimeout(() => setShakeId((prev) => (prev === choiceId ? null : prev)), 420);
    }
  };

  return (
    <div
      className="esl-lab-root rounded-2xl border p-4 sm:p-5 shadow-xl relative overflow-hidden"
      style={{
        backgroundColor: '#0b1327',
        borderColor: 'rgba(56, 189, 248, 0.35)',
        color: '#e2e8f0',
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] font-black" style={{ color: '#67e8f9' }}>
            {config.eyebrow} · {moduleCode}
          </p>
          <h4 className="text-lg sm:text-xl font-black mt-0.5" style={{ color: '#f8fafc' }}>
            {config.title}
          </h4>
          <p className="text-xs mt-1" style={{ color: '#94a3b8' }}>
            {config.subtitle}
          </p>
        </div>

        <div
          className="inline-flex rounded-xl p-1 border gap-1 shrink-0"
          style={{ backgroundColor: '#0f172a', borderColor: 'rgba(148, 163, 184, 0.25)' }}
          role="tablist"
          aria-label={`Mod makmal interaktif ${moduleCode}`}
        >
          {[
            { id: 'explore', label: 'Teroka & Lerai', icon: Layers },
            { id: 'quiz', label: 'Uji: Namakan!', icon: HelpCircle },
          ].map(({ id, label, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchMode(id)}
                className="relative inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg text-[11px] sm:text-xs font-extrabold cursor-pointer transition-colors"
                style={{ color: active ? '#0f172a' : '#cbd5e1' }}
              >
                {active && (
                  <motion.span
                    layoutId={`lab-mode-${moduleCode}`}
                    transition={reduced ? { duration: 0.1 } : { type: 'spring', duration: 0.35, bounce: 0.18 }}
                    className="absolute inset-0 rounded-lg"
                    style={{ backgroundColor: id === 'quiz' ? '#fbbf24' : '#38bdf8' }}
                  />
                )}
                <Icon size={13} className="relative z-10" aria-hidden="true" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {!isQuiz ? (
          <>
            <span className="text-xs" style={{ color: '#94a3b8' }}>
              Klik mana-mana blok berwarna untuk penerangan ringkas.
            </span>
            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.96 }}
              onClick={() => setExploded((v) => !v)}
              aria-pressed={exploded}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg border text-xs font-extrabold cursor-pointer transition-colors"
              style={{
                backgroundColor: exploded ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.9)',
                borderColor: exploded ? '#38bdf8' : 'rgba(148, 163, 184, 0.35)',
                color: exploded ? '#e0f2fe' : '#e2e8f0',
              }}
            >
              {exploded ? <Minimize2 size={13} aria-hidden="true" /> : <Maximize2 size={13} aria-hidden="true" />}
              <span>{exploded ? 'Susun Rapat' : 'Lerai Komponen'}</span>
            </motion.button>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-black"
              style={{
                backgroundColor: allSolved ? 'rgba(16, 185, 129, 0.2)' : 'rgba(251, 191, 36, 0.16)',
                borderColor: allSolved ? '#34d399' : '#fbbf24',
                color: allSolved ? '#a7f3d0' : '#fde68a',
              }}
            >
              {allSolved ? <CheckCircle size={13} aria-hidden="true" /> : <Target size={13} aria-hidden="true" />}
              <span>
                {allSolved
                  ? `Skor ${layers.length}/${layers.length} Lengkap!`
                  : `Namakan Blok ${layers.findIndex((l) => l.id === targetLayer.id) + 1} (${matchedCount}/${layers.length} tepat)`}
              </span>
            </span>
            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.96 }}
              onClick={resetQuiz}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg border text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                borderColor: 'rgba(148, 163, 184, 0.3)',
                color: '#cbd5e1',
              }}
            >
              <RotateCcw size={12} aria-hidden="true" />
              <span>Mula Semula</span>
            </motion.button>
          </div>
        )}
      </div>

      {/* Interactive Stacked / Exploded Visual Layers */}
      <div
        className="mt-4 rounded-xl border p-3 sm:p-4"
        style={{ backgroundColor: '#070d1c', borderColor: 'rgba(51, 65, 85, 0.85)' }}
      >
        <div
          className="flex flex-col transition-all"
          style={{ gap: showExploded ? '0.85rem' : '0.32rem' }}
        >
          {layers.map((layer, idx) => {
            const Icon = layer.icon;
            const solved = Boolean(matched[layer.id]);
            const active = isQuiz ? targetId === layer.id && !allSolved : selectedId === layer.id;

            return (
              <motion.button
                key={layer.id}
                type="button"
                layout={!reduced}
                transition={spring}
                whileTap={reduced ? undefined : { scale: 0.985 }}
                onClick={() => {
                  if (isQuiz) {
                    if (!solved) setTargetId(layer.id);
                  } else {
                    setSelectedId(layer.id);
                  }
                }}
                style={{
                  backgroundColor: solved && isQuiz
                    ? 'rgba(6, 78, 59, 0.55)'
                    : active
                      ? 'rgba(30, 41, 59, 0.98)'
                      : 'rgba(15, 23, 42, 0.85)',
                  borderColor: solved && isQuiz
                    ? '#34d399'
                    : active
                      ? layer.color
                      : 'rgba(148, 163, 184, 0.25)',
                  boxShadow: active ? `0 0 0 1px ${layer.color}` : 'none',
                }}
                className="w-full text-left rounded-xl border px-3.5 py-2.5 flex items-center gap-3 cursor-pointer"
              >
                {/* Solid color swatch bar */}
                <span
                  className="w-3 self-stretch rounded-full shrink-0"
                  style={{ backgroundColor: layer.color, minHeight: '28px' }}
                  aria-hidden="true"
                />

                {/* Number / Check pill */}
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0"
                  style={{
                    backgroundColor: solved && isQuiz ? '#10b981' : layer.color,
                    color: '#0f172a',
                  }}
                >
                  {solved && isQuiz ? <CheckCircle size={15} aria-hidden="true" /> : idx + 1}
                </span>

                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', color: layer.color }}
                  aria-hidden="true"
                >
                  <Icon size={16} />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-black leading-tight" style={{ color: '#f8fafc' }}>
                    {isQuiz && !solved ? `Blok ${idx + 1}: Apakah nama lapisan ini?` : layer.short}
                  </p>
                  <p className="text-[11px] truncate mt-0.5" style={{ color: isQuiz && !solved ? '#fde68a' : '#94a3b8' }}>
                    {isQuiz && !solved ? layer.clue : layer.tag}
                  </p>
                </div>

                {showExploded && !isQuiz && (
                  <span
                    className="hidden sm:inline-flex px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider shrink-0"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      color: layer.color,
                    }}
                  >
                    #{idx + 1}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Bottom Area: Detail Callout OR Answer Chips */}
      {!isQuiz ? (
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedLayer.id}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.16, ease: fastEase }}
            className="mt-3 rounded-xl border p-3.5 flex items-start gap-3"
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.92)',
              borderColor: selectedLayer.color,
            }}
          >
            <span
              className="w-3.5 h-3.5 rounded-full shrink-0 mt-0.5 border border-white/80"
              style={{ backgroundColor: selectedLayer.color }}
              aria-hidden="true"
            />
            <div className="min-w-0 text-xs sm:text-sm leading-relaxed">
              <p className="font-black" style={{ color: '#f8fafc' }}>
                {selectedLayer.short}{' '}
                <span className="font-semibold text-xs" style={{ color: selectedLayer.color }}>
                  ({selectedLayer.tag})
                </span>
              </p>
              <p className="mt-0.5" style={{ color: '#cbd5e1' }}>
                {selectedLayer.role}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      ) : (
        <div className="mt-3 space-y-3">
          {!allSolved ? (
            <div
              className="rounded-xl border p-3"
              style={{ backgroundColor: 'rgba(15, 23, 42, 0.85)', borderColor: 'rgba(251, 191, 36, 0.4)' }}
            >
              <p className="text-xs font-bold mb-2 flex items-center gap-1.5" style={{ color: '#fde68a' }}>
                <span
                  className="w-3 h-3 rounded-full border border-white"
                  style={{ backgroundColor: targetLayer.color }}
                  aria-hidden="true"
                />
                <span>
                  Pilih jawapan untuk Blok {layers.findIndex((l) => l.id === targetLayer.id) + 1}:
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                {chips.map((chip) => {
                  const used = Boolean(matched[chip.id]);
                  const isShaking = shakeId === chip.id;
                  return (
                    <motion.button
                      key={chip.id}
                      type="button"
                      disabled={used}
                      whileTap={reduced || used ? undefined : { scale: 0.96 }}
                      animate={!reduced && isShaking ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
                      transition={{ duration: 0.32 }}
                      onClick={() => handleAnswer(chip.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-extrabold cursor-pointer disabled:opacity-40 disabled:cursor-default transition-colors"
                      style={{
                        backgroundColor: used ? 'rgba(16, 185, 129, 0.14)' : '#1e293b',
                        borderColor: isShaking
                          ? '#fb7185'
                          : used
                            ? 'rgba(52, 211, 153, 0.45)'
                            : 'rgba(148, 163, 184, 0.4)',
                        color: used ? '#6ee7b7' : '#f1f5f9',
                      }}
                    >
                      {used && <CheckCircle size={12} aria-hidden="true" />}
                      <span>{chip.short}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ) : (
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              transition={spring}
              className="relative rounded-xl border p-4 text-center overflow-hidden"
              style={{ backgroundColor: 'rgba(6, 78, 59, 0.45)', borderColor: '#34d399' }}
            >
              {!reduced && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
                  {DOTS.map((dot, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 1, x: 0, y: 0, scale: 0.9 }}
                      animate={{ opacity: 0, x: dot.x, y: dot.y, scale: 1.25 }}
                      transition={{ duration: 0.72, ease: fastEase, delay: idx * 0.025 }}
                      className="absolute w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: dot.color }}
                    />
                  ))}
                </div>
              )}
              <div
                className="inline-flex items-center justify-center w-11 h-11 rounded-full mb-2"
                style={{ backgroundColor: 'rgba(52, 211, 153, 0.22)', color: '#6ee7b7' }}
              >
                <Award size={24} aria-hidden="true" />
              </div>
              <p className="text-sm font-black" style={{ color: '#ecfdf5' }}>
                Tahniah! Semua {layers.length} komponen {moduleCode} berjaya dinamakan.
              </p>
              <p className="text-xs mt-1" style={{ color: '#a7f3d0' }}>
                Teruskan ke kuiz 5 soalan di bawah untuk buka nota seterusnya.
              </p>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {feedback && !allSolved && (
              <motion.div
                key={feedback.msg}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: fastEase }}
                className="rounded-lg border px-3 py-2 text-xs font-semibold flex items-start gap-2"
                style={{
                  backgroundColor:
                    feedback.type === 'ok' ? 'rgba(6, 78, 59, 0.42)' : 'rgba(120, 53, 15, 0.45)',
                  borderColor: feedback.type === 'ok' ? '#34d399' : '#fbbf24',
                  color: feedback.type === 'ok' ? '#d1fae5' : '#fef3c7',
                }}
              >
                {feedback.type === 'ok' ? (
                  <CheckCircle size={14} className="shrink-0 mt-0.5" style={{ color: '#34d399' }} aria-hidden="true" />
                ) : (
                  <XCircle size={14} className="shrink-0 mt-0.5" style={{ color: '#fbbf24' }} aria-hidden="true" />
                )}
                <span>{feedback.msg}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export default function InteractiveModuleLab({ moduleCode }) {
  if (moduleCode === 'IKR3033') {
    return <FiberAnatomyLab />;
  }
  const config = MODULE_LABS[moduleCode];
  if (!config) return null;
  return <GenericExplodeLab moduleCode={moduleCode} config={config} />;
}
