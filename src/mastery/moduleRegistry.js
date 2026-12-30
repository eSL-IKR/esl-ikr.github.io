// Verified registry of all 16 eSL-IKR modules across 3 semesters.
// Every noteSectionId matches an actual section id inside the corresponding module file
// (or 'menu' for IKR3013/IKR3023 flat quizzes which cover all 8 topics).

export const MODULES = [
  // Semester 1
  {
    code: 'IKR3013',
    semester: 1,
    title: 'Computer Hardware & Software',
    readKey: 'ikr3013_progress',
    readType: 'count',
    noteCount: 8,
    totalQuestions: 90,
    passScore: null,
    topics: [
      { topicId: 'IKR3013:kp1', kpId: 'kp1', kpCode: 'KP 1/5', title: 'Pengenalan Komponen Komputer', noteSectionId: 'cpu', questionCount: 35 },
      { topicId: 'IKR3013:kp2', kpId: 'kp2', kpCode: 'KP 2/5', title: 'Pengenalan kepada Perkakasan Komputer', noteSectionId: 'motherboard', questionCount: 30 },
      { topicId: 'IKR3013:kp3', kpId: 'kp3', kpCode: 'KP 3/5', title: 'Pengenalan kepada Sistem Komputer', noteSectionId: 'os', questionCount: 5 },
      { topicId: 'IKR3013:kp4', kpId: 'kp4', kpCode: 'KP 4/5', title: 'Pengenalan kepada Aplikasi Komputer', noteSectionId: 'os', questionCount: 10 },
      { topicId: 'IKR3013:kp5', kpId: 'kp5', kpCode: 'KP 5/5', title: 'Pengenalan kepada Rekod Pemasangan Perkakasan dan Sistem Komputer', noteSectionId: 'io', questionCount: 10 },
    ],
  },
  {
    code: 'IKR3023',
    semester: 1,
    title: 'Network Structured Cabling',
    readKey: 'ikr3023_progress',
    readType: 'count',
    noteCount: 8,
    totalQuestions: 40,
    passScore: null,
    topics: [
      { topicId: 'IKR3023:kp1', kpId: 'kp1', kpCode: 'KP 1/4', title: 'Pengenalan kepada Rangkaian', noteSectionId: 'topologi', questionCount: 10 },
      { topicId: 'IKR3023:kp2', kpId: 'kp2', kpCode: 'KP 2/4', title: 'Pengenalan kepada Perkakasan Rangkaian', noteSectionId: 'alatan', questionCount: 12 },
      { topicId: 'IKR3023:kp3', kpId: 'kp3', kpCode: 'KP 3/4', title: 'Pengenalan kepada Pelan Rangkaian', noteSectionId: 'struktur', questionCount: 8 },
      { topicId: 'IKR3023:kp4', kpId: 'kp4', kpCode: 'KP 4/4', title: 'Pengenalan kepada Pemasangan Kabel', noteSectionId: 'prosedur', questionCount: 10 },
    ],
  },
  {
    code: 'IKR3033',
    semester: 1,
    title: 'Fiber Cabling',
    readKey: 'ikr3033-read-state',
    readType: 'array',
    noteCount: 8,
    totalQuestions: 120,
    passScore: 18,
    topics: [
      { topicId: 'IKR3033:kp1', kpId: 'kp1', kpCode: 'KP 1/4', title: 'Pengenalan kepada Fiber Optik', noteSectionId: 'intro', questionCount: 30 },
      { topicId: 'IKR3033:kp2', kpId: 'kp2', kpCode: 'KP 2/4', title: 'Teknik Penyambungan Fiber Optik', noteSectionId: 'connection', questionCount: 30 },
      { topicId: 'IKR3033:kp3', kpId: 'kp3', kpCode: 'KP 3/4', title: 'Pengenalan kepada Pengujian Rangkaian Komputer', noteSectionId: 'testing', questionCount: 30 },
      { topicId: 'IKR3033:kp4', kpId: 'kp4', kpCode: 'KP 4/4', title: 'Pengenalan kepada Aktiviti Uji Kabel Secara Individu', noteSectionId: 'docs', questionCount: 30 },
    ],
  },
  {
    code: 'IKR3043',
    semester: 1,
    title: 'Computer Fundamental Network',
    readKey: 'ikr3043-read-state',
    readType: 'array',
    noteCount: 8,
    totalQuestions: 150,
    passScore: 18,
    topics: [
      { topicId: 'IKR3043:kp1', kpId: 'kp1', kpCode: 'KP 1/5', title: 'Peranti Rangkaian, Firewall & Rak Server', noteSectionId: 'devices', questionCount: 30 },
      { topicId: 'IKR3043:kp2', kpId: 'kp2', kpCode: 'KP 2/5', title: 'Pemasangan & Mounting Peranti dalam Rak', noteSectionId: 'topology', questionCount: 30 },
      { topicId: 'IKR3043:kp3', kpId: 'kp3', kpCode: 'KP 3/5', title: 'Rangkaian Tanpa Wayar & Access Point', noteSectionId: 'types', questionCount: 30 },
      { topicId: 'IKR3043:kp4', kpId: 'kp4', kpCode: 'KP 4/5', title: 'Patching, Pelabelan & Firmware AP', noteSectionId: 'protocol', questionCount: 30 },
      { topicId: 'IKR3043:kp5', kpId: 'kp5', kpCode: 'KP 5/5', title: 'Peranti Nod Akhir & Pemasangan Rangkaian', noteSectionId: 'troubleshooting', questionCount: 30 },
    ],
  },
  {
    code: 'IKR3053',
    semester: 1,
    title: 'Wireless Technology',
    readKey: 'ikr3053-read-state',
    readType: 'array',
    noteCount: 9,
    totalQuestions: 150,
    passScore: 18,
    topics: [
      { topicId: 'IKR3053:kp1', kpId: 'kp1', kpCode: 'KP 1/5', title: 'Pengenalan kepada Wireless Technology', noteSectionId: 'intro', questionCount: 30 },
      { topicId: 'IKR3053:kp2', kpId: 'kp2', kpCode: 'KP 2/5', title: 'Pengenalan kepada Antaramuka Wireless Access Point (AP)', noteSectionId: 'roles', questionCount: 30 },
      { topicId: 'IKR3053:kp3', kpId: 'kp3', kpCode: 'KP 3/5', title: 'Kaedah Konfigurasi Wireless Access Point (AP)', noteSectionId: 'channel', questionCount: 30 },
      { topicId: 'IKR3053:kp4', kpId: 'kp4', kpCode: 'KP 4/5', title: 'Pengenalan kepada Transmitter dan Receiver Sistem Wireless AP', noteSectionId: 'antenna', questionCount: 30 },
      { topicId: 'IKR3053:kp5', kpId: 'kp5', kpCode: 'KP 5/5', title: 'Pengenalan kepada Extensible Authentication Protocol (EAP)', noteSectionId: 'eap', questionCount: 30 },
    ],
  },
  {
    code: 'IKR3082',
    semester: 1,
    title: 'Network Documentation',
    readKey: 'ikr3082-read-state',
    readType: 'array',
    noteCount: 8,
    totalQuestions: 120,
    passScore: 18,
    topics: [
      { topicId: 'IKR3082:kp1', kpId: 'kp1', kpCode: 'KP 1/4', title: 'Pengenalan & Perkakasan Rangkaian', noteSectionId: 'intro', questionCount: 30 },
      { topicId: 'IKR3082:kp2', kpId: 'kp2', kpCode: 'KP 2/4', title: 'Senarai Semak Konfigurasi Rangkaian', noteSectionId: 'configChecklist', questionCount: 30 },
      { topicId: 'IKR3082:kp3', kpId: 'kp3', kpCode: 'KP 3/4', title: 'Rajah Rangkaian & Topologi', noteSectionId: 'diagram', questionCount: 30 },
      { topicId: 'IKR3082:kp4', kpId: 'kp4', kpCode: 'KP 4/4', title: 'Prosedur Rekod Konfigurasi & Audit', noteSectionId: 'record', questionCount: 30 },
    ],
  },

  // Semester 2
  {
    code: 'IKR3063',
    semester: 2,
    title: 'Ethernet Switching Essentials',
    readKey: 'ikr3063-read-state',
    readType: 'array',
    noteCount: 8,
    totalQuestions: 60,
    passScore: 18,
    topics: [
      { topicId: 'IKR3063:kp1', kpId: 'kp1', kpCode: 'KP 1/2', title: 'Pengenalan Suis, Jenis & Kaedah Pensuisan', noteSectionId: 'intro', questionCount: 30 },
      { topicId: 'IKR3063:kp2', kpId: 'kp2', kpCode: 'KP 2/2', title: 'VLAN, Inter-VLAN Routing & Keselamatan Rangkaian', noteSectionId: 'vlan', questionCount: 30 },
    ],
  },
  {
    code: 'IKR3073',
    semester: 2,
    title: 'Basic Routing Configuration',
    readKey: 'ikr3073-read-state',
    readType: 'array',
    noteCount: 8,
    totalQuestions: 150,
    passScore: 18,
    topics: [
      { topicId: 'IKR3073:kp1', kpId: 'kp1', kpCode: 'KP 1/5', title: 'Pengenalan kepada Penghala Rangkaian', noteSectionId: 'intro', questionCount: 30 },
      { topicId: 'IKR3073:kp2', kpId: 'kp2', kpCode: 'KP 2/5', title: 'Proses Booting, IOS & Interface Router', noteSectionId: 'boot', questionCount: 30 },
      { topicId: 'IKR3073:kp3', kpId: 'kp3', kpCode: 'KP 3/5', title: 'Path Determination, Longest Match & Jadual Penghalaan', noteSectionId: 'path', questionCount: 30 },
      { topicId: 'IKR3073:kp4', kpId: 'kp4', kpCode: 'KP 4/5', title: 'Konfigurasi Asas & Penghantaran Paket', noteSectionId: 'config', questionCount: 30 },
      { topicId: 'IKR3073:kp5', kpId: 'kp5', kpCode: 'KP 5/5', title: 'Static Routing, Default Route & Troubleshooting', noteSectionId: 'static', questionCount: 30 },
    ],
  },
  {
    code: 'IKR3093',
    semester: 2,
    title: 'Server Essentials',
    readKey: 'ikr3093-read-state',
    readType: 'array',
    noteCount: 8,
    totalQuestions: 180,
    passScore: 18,
    topics: [
      { topicId: 'IKR3093:kp1', kpId: 'kp1', kpCode: 'KP 1/6', title: 'Senibina & Jenis Sistem Pelayan', noteSectionId: 'intro', questionCount: 30 },
      { topicId: 'IKR3093:kp2', kpId: 'kp2', kpCode: 'KP 2/6', title: 'Pemasangan & Penyusunan Perkakasan Pelayan', noteSectionId: 'assembly', questionCount: 30 },
      { topicId: 'IKR3093:kp3', kpId: 'kp3', kpCode: 'KP 3/6', title: 'Kaedah Pengujian Komponen Hardware Server', noteSectionId: 'testing', questionCount: 30 },
      { topicId: 'IKR3093:kp4', kpId: 'kp4', kpCode: 'KP 4/6', title: 'Perisian Sistem Operasi Server', noteSectionId: 'os', questionCount: 30 },
      { topicId: 'IKR3093:kp5', kpId: 'kp5', kpCode: 'KP 5/6', title: 'Prosedur Instalasi & Penyelenggaraan OS Server', noteSectionId: 'install', questionCount: 30 },
      { topicId: 'IKR3093:kp6', kpId: 'kp6', kpCode: 'KP 6/6', title: 'Pengujian Perisian Sistem Operasi (OS) Pelayan', noteSectionId: 'ostesting', questionCount: 30 },
    ],
  },
  {
    code: 'IKR3103',
    semester: 2,
    title: 'Network Operating System',
    readKey: 'ikr3103-read-state',
    readType: 'array',
    noteCount: 8,
    totalQuestions: 150,
    passScore: 18,
    topics: [
      { topicId: 'IKR3103:kp1', kpId: 'kp1', kpCode: 'KP 1/5', title: 'Fungsi & Konfigurasi Perkhidmatan Rangkaian', noteSectionId: 'web', questionCount: 30 },
      { topicId: 'IKR3103:kp2', kpId: 'kp2', kpCode: 'KP 2/5', title: 'Prosedur Konfigurasi Web Server', noteSectionId: 'webconf', questionCount: 30 },
      { topicId: 'IKR3103:kp3', kpId: 'kp3', kpCode: 'KP 3/5', title: 'Prosedur Konfigurasi DNS Server', noteSectionId: 'dnsconf', questionCount: 30 },
      { topicId: 'IKR3103:kp4', kpId: 'kp4', kpCode: 'KP 4/5', title: 'Prosedur Konfigurasi DHCP Server', noteSectionId: 'dhcpconf', questionCount: 30 },
      { topicId: 'IKR3103:kp5', kpId: 'kp5', kpCode: 'KP 5/5', title: 'Prosedur Konfigurasi Directory Server', noteSectionId: 'ldapconf', questionCount: 30 },
    ],
  },
  {
    code: 'IKR3113',
    semester: 2,
    title: 'Network Monitoring Services',
    readKey: 'ikr3113-read-state',
    readType: 'array',
    noteCount: 8,
    totalQuestions: 180,
    passScore: 18,
    topics: [
      { topicId: 'IKR3113:kp1', kpId: 'kp1', kpCode: 'KP 1/6', title: 'Pengenalan kepada Network Monitoring System (NMS)', noteSectionId: 'nms-intro', questionCount: 30 },
      { topicId: 'IKR3113:kp2', kpId: 'kp2', kpCode: 'KP 2/6', title: 'Sistem Operasi Network Monitoring System', noteSectionId: 'nms-install', questionCount: 30 },
      { topicId: 'IKR3113:kp3', kpId: 'kp3', kpCode: 'KP 3/6', title: 'Simple Network Management Protocol (SNMP) dalam NMS', noteSectionId: 'snmp', questionCount: 30 },
      { topicId: 'IKR3113:kp4', kpId: 'kp4', kpCode: 'KP 4/6', title: 'Pengenalan kepada Network Attached Storage (NAS)', noteSectionId: 'nas-intro', questionCount: 30 },
      { topicId: 'IKR3113:kp5', kpId: 'kp5', kpCode: 'KP 5/6', title: 'Sistem Operasi NAS dan Sistem RAID', noteSectionId: 'raid', questionCount: 30 },
      { topicId: 'IKR3113:kp6', kpId: 'kp6', kpCode: 'KP 6/6', title: 'Pengurusan Network Attached Storage (NAS)', noteSectionId: 'nas-access', questionCount: 30 },
    ],
  },
  {
    code: 'IKR3133',
    semester: 2,
    title: 'Network Security Essentials',
    readKey: 'ikr3133-read-state',
    readType: 'array',
    noteCount: 8,
    totalQuestions: 120,
    passScore: 18,
    topics: [
      { topicId: 'IKR3133:kp1', kpId: 'kp1', kpCode: 'KP 1/4', title: 'Pengenalan Kepada Rangkaian Firewall', noteSectionId: 'fw-intro', questionCount: 30 },
      { topicId: 'IKR3133:kp2', kpId: 'kp2', kpCode: 'KP 2/4', title: 'Konsep Asas Keselamatan Rangkaian Firewall', noteSectionId: 'fw-policy', questionCount: 30 },
      { topicId: 'IKR3133:kp3', kpId: 'kp3', kpCode: 'KP 3/4', title: 'Pengenalan Parameter Konfigurasi Firewall', noteSectionId: 'fw-zones', questionCount: 30 },
      { topicId: 'IKR3133:kp4', kpId: 'kp4', kpCode: 'KP 4/4', title: 'Perlaksanaan Sistem Firewall Dalam Rangkaian', noteSectionId: 'fw-deploy', questionCount: 30 },
    ],
  },
  {
    code: 'IKR3122',
    semester: 2,
    title: 'Project Management',
    readKey: 'ikr3122-read-state',
    readType: 'array',
    noteCount: 8,
    totalQuestions: 180,
    passScore: 18,
    topics: [
      { topicId: 'IKR3122:kp1', kpId: 'kp1', kpCode: 'KP 1/6', title: 'Pengenalan Kepada Tinjauan Tapak Pemasangan Peralatan Rangkaian', noteSectionId: 'pm-survey', questionCount: 30 },
      { topicId: 'IKR3122:kp2', kpId: 'kp2', kpCode: 'KP 2/6', title: 'Peralatan Tinjauan Tapak Pemasangan Peralatan Rangkaian', noteSectionId: 'pm-tools', questionCount: 30 },
      { topicId: 'IKR3122:kp3', kpId: 'kp3', kpCode: 'KP 3/6', title: 'Pengenalan Kepada WLAN (Wireless Local Area Network)', noteSectionId: 'pm-wlan', questionCount: 30 },
      { topicId: 'IKR3122:kp4', kpId: 'kp4', kpCode: 'KP 4/6', title: 'Pengenalan Kepada Liputan Isyarat Tanpa Wayar', noteSectionId: 'pm-signal', questionCount: 30 },
      { topicId: 'IKR3122:kp5', kpId: 'kp5', kpCode: 'KP 5/6', title: 'Pengenalan Kepada Skop Kerja Pemasangan Peralatan Rangkaian', noteSectionId: 'pm-scope', questionCount: 30 },
      { topicId: 'IKR3122:kp6', kpId: 'kp6', kpCode: 'KP 6/6', title: 'Pengenalan Kepada Lukisan Rangkaian Komputer', noteSectionId: 'pm-draw', questionCount: 30 },
    ],
  },

  // Semester 3 (1-to-1 KP to note section mapping via ModulSem3.jsx)
  {
    code: 'IKR3143',
    semester: 3,
    title: 'Network Security Hardening',
    readKey: 'ikr3143-read-state',
    readType: 'array',
    noteCount: 6,
    totalQuestions: 120,
    passScore: 12,
    topics: [
      { topicId: 'IKR3143:kp1', kpId: 'kp1', kpCode: 'KP 1/6', title: 'Pengenalan kepada Network Security Hardening', noteSectionId: 'n1', questionCount: 20 },
      { topicId: 'IKR3143:kp2', kpId: 'kp2', kpCode: 'KP 2/6', title: 'Dasar & Saringan Keselamatan Rangkaian', noteSectionId: 'n2', questionCount: 20 },
      { topicId: 'IKR3143:kp3', kpId: 'kp3', kpCode: 'KP 3/6', title: 'Nasihat Keselamatan Rangkaian & Kemas Kini Tindak Balas Ancaman', noteSectionId: 'n3', questionCount: 20 },
      { topicId: 'IKR3143:kp4', kpId: 'kp4', kpCode: 'KP 4/6', title: 'Keselamatan Peralatan Rangkaian', noteSectionId: 'n4', questionCount: 20 },
      { topicId: 'IKR3143:kp5', kpId: 'kp5', kpCode: 'KP 5/6', title: 'Pengukuhan Tahap Keselamatan Rangkaian', noteSectionId: 'n5', questionCount: 20 },
      { topicId: 'IKR3143:kp6', kpId: 'kp6', kpCode: 'KP 6/6', title: 'Pemeliharaan Keselamatan Sistem Pengoperasian Rangkaian', noteSectionId: 'n6', questionCount: 20 },
    ],
  },
  {
    code: 'IKR3153',
    semester: 3,
    title: 'Network Automation Services',
    readKey: 'ikr3153-read-state',
    readType: 'array',
    noteCount: 4,
    totalQuestions: 80,
    passScore: 12,
    topics: [
      { topicId: 'IKR3153:kp1', kpId: 'kp1', kpCode: 'KP 1/4', title: 'Bahasa Pengaturcaraan Automasi Rangkaian (Python, Bash, Perl)', noteSectionId: 'n1', questionCount: 20 },
      { topicId: 'IKR3153:kp2', kpId: 'kp2', kpCode: 'KP 2/4', title: 'Kaedah Pemasangan & Alat Automasi (Ansible, Chef, Puppet)', noteSectionId: 'n2', questionCount: 20 },
      { topicId: 'IKR3153:kp3', kpId: 'kp3', kpCode: 'KP 3/4', title: 'Code Editor, Git & Prosedur Pemasangan Alat', noteSectionId: 'n3', questionCount: 20 },
      { topicId: 'IKR3153:kp4', kpId: 'kp4', kpCode: 'KP 4/4', title: 'Penggunaan Automasi, API & Pembangunan Skrip Rangkaian', noteSectionId: 'n4', questionCount: 20 },
    ],
  },
  {
    code: 'IKR3163',
    semester: 3,
    title: 'Network Maintenance',
    readKey: 'ikr3163-read-state',
    readType: 'array',
    noteCount: 5,
    totalQuestions: 100,
    passScore: 12,
    topics: [
      { topicId: 'IKR3163:kp1', kpId: 'kp1', kpCode: 'KP 1/5', title: 'Pengalamatan IPv4 & Subnetting', noteSectionId: 'n1', questionCount: 20 },
      { topicId: 'IKR3163:kp2', kpId: 'kp2', kpCode: 'KP 2/5', title: 'Variable Length Subnet Mask (VLSM)', noteSectionId: 'n2', questionCount: 20 },
      { topicId: 'IKR3163:kp3', kpId: 'kp3', kpCode: 'KP 3/5', title: 'IPv6 & Reka Bentuk Berstruktur', noteSectionId: 'n3', questionCount: 20 },
      { topicId: 'IKR3163:kp4', kpId: 'kp4', kpCode: 'KP 4/5', title: 'Ancaman Siber & Akses Tanpa Kebenaran', noteSectionId: 'n4', questionCount: 20 },
      { topicId: 'IKR3163:kp5', kpId: 'kp5', kpCode: 'KP 5/5', title: 'Pengukuhan Keselamatan Peranti Penghujung (End Node) & Kemas Kini OS', noteSectionId: 'n5', questionCount: 20 },
    ],
  },
];

export const MODULE_BY_CODE = Object.freeze(
  Object.fromEntries(MODULES.map((m) => [m.code, m])),
);

export function readModuleReadingProgress(code, storage = globalThis.localStorage) {
  const mod = MODULE_BY_CODE[code];
  if (!mod || !storage) return { done: 0, total: mod ? mod.noteCount : 0, pct: 0 };
  try {
    if (mod.readType === 'count') {
      const done = Math.min(mod.noteCount, Math.max(0, parseInt(storage.getItem(mod.readKey), 10) || 0));
      return { done, total: mod.noteCount, pct: Math.round((done / mod.noteCount) * 100) };
    }
    const raw = JSON.parse(storage.getItem(mod.readKey));
    if (Array.isArray(raw) && raw.length > 0) {
      const done = raw.filter(Boolean).length;
      return { done, total: raw.length, pct: Math.round((done / raw.length) * 100) };
    }
  } catch {
    // Storage unavailable or corrupted
  }
  return { done: 0, total: mod.noteCount, pct: 0 };
}
