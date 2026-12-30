import { createElement } from 'react';
import {
  Activity, BookOpen, Cable, CalendarRange, ClipboardCheck, ClipboardList, Cloud, Cpu, DatabaseBackup,
  FileText, Filter, Flame, GitBranch, Globe, HardDrive, KeyRound, Layers, Lock, Network, Plug,
  Radio, RefreshCw, Router, Scale, Scissors, Search, Server, Share2, ShieldAlert, ShieldCheck,
  Shuffle, Table, Target, Terminal, TestTube, Wifi, Workflow, Wrench, Zap,
} from 'lucide-react';

/*
  Peta kata kunci -> ikon untuk tajuk (h3/h4) dalam nota modul. Kunci huruf kecil, dipadankan pada permulaan perkataan.
  Padanan pertama menang; tiada padanan -> BookOpen.
*/
const ICONS = {
  // Fiber optik
  fiber: Cable, gentian: Cable, splice: Zap, splicing: Zap, fusion: Zap, otdr: Activity,
  laser: Zap, cahaya: Radio, cleave: Scissors, cleaving: Scissors, vfl: Search,
  attenuation: Activity, loss: Activity, core: Layers, cladding: Layers, coating: Layers,
  // Keselamatan & Hardening
  firewall: Flame, 'tembok api': Flame, dmz: ShieldCheck, acl: Filter, nat: Shuffle,
  vpn: Lock, 'zero trust': ShieldAlert, ids: ShieldAlert, ips: ShieldAlert,
  mfa: KeyRound, '2fa': KeyRound, 'kata laluan': KeyRound, password: KeyRound, pengesahan: KeyRound,
  penyulitan: Lock, encryption: Lock, tls: Lock, ssl: Lock,
  malware: ShieldAlert, phishing: ShieldAlert, ransomware: ShieldAlert, ancaman: ShieldAlert, serangan: ShieldAlert,
  hardening: ShieldCheck, pengukuhan: ShieldCheck, antivirus: ShieldCheck, keselamatan: ShieldCheck, security: ShieldCheck,
  patch: RefreshCw, tampalan: RefreshCw, 'kemas kini': RefreshCw,
  cia: ShieldCheck, rbac: KeyRound, iam: KeyRound,
  // Wireless
  'wi-fi': Wifi, wifi: Wifi, wlan: Wifi, wireless: Wifi, 'tanpa wayar': Wifi,
  frekuensi: Wifi, saluran: Wifi, channel: Wifi, antena: Radio, antenna: Radio,
  liputan: Wifi, isyarat: Radio, eap: KeyRound, wpa: Lock, ssid: Wifi, ap: Wifi,
  // Dokumentasi & Pengurusan Projek
  dokumentasi: FileText, dokumen: FileText, pelan: ClipboardList, label: FileText, pelabelan: FileText,
  audit: ClipboardCheck, pengauditan: ClipboardCheck, semakan: ClipboardCheck, rekod: FileText,
  gantt: CalendarRange, wbs: Layers, projek: ClipboardList, skop: Target, kos: Scale, bajet: Scale, risiko: ShieldAlert,
  // Rangkaian, Switching & Routing
  router: Router, penghalaan: Router, routing: Router, ospf: Router, rip: Router,
  statik: Router, static: Router, dinamik: Router, dynamic: Router, gateway: Router,
  suis: Cable, switch: Cable, trunk: GitBranch, access: Cable, kabel: Cable, port: Cable, rj45: Cable,
  vlan: Network, stp: Workflow, 'spanning tree': Workflow,
  ipv4: Network, ipv6: Network, vlsm: Network, subnet: Network, subnetting: Network,
  topologi: Network, rangkaian: Network, lan: Network, wan: Globe,
  // Automasi & CLI
  python: Terminal, ansible: Workflow, chef: Workflow, puppet: Workflow, automasi: Workflow,
  git: GitBranch, branching: GitBranch, api: Plug,
  booting: Terminal, boot: Terminal, cli: Terminal, perintah: Terminal, skrip: Terminal, ssh: Terminal, telnet: Terminal,
  // Server, NOS & Monitoring
  dns: Globe, dhcp: Share2, dora: Share2, 'active directory': Server, ldap: Server,
  linux: Terminal, windows: Server, ubuntu: Terminal,
  snmp: Activity, syslog: FileText, zabbix: Activity, nagios: Activity, nms: Activity,
  pemantauan: Activity, monitor: Activity,
  raid: HardDrive, cakera: HardDrive, storan: HardDrive, nas: HardDrive, san: HardDrive,
  sandaran: DatabaseBackup, backup: DatabaseBackup, pemulihan: DatabaseBackup,
  hypervisor: Layers, 'mesin maya': Layers, virtual: Layers,
  pelayan: Server, server: Server, awan: Cloud, cloud: Cloud,
  // Penyelenggaraan & Umum
  troubleshoot: Wrench, selenggara: Wrench, penyelenggaraan: Wrench, 'baik pulih': Wrench, uji: TestTube, pengujian: TestTube,
  jadual: Table, perbandingan: Scale, vs: Scale,
  komponen: Cpu, senibina: Cpu, peranti: Cpu, perkakasan: Cpu,
  aliran: Workflow, proses: Workflow, kitaran: Workflow, langkah: ClipboardCheck,
  siaran: Radio, broadcast: Radio, tujuan: Target, rumusan: ClipboardCheck,
};

const escapeRegExp = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RULES = Object.entries(ICONS).map(([key, Icon]) => [new RegExp(`(^|[^a-z0-9])${escapeRegExp(key)}`), Icon]);

function findIcon(text) {
  const t = String(text || '').toLowerCase().slice(0, 120);
  const hit = RULES.find(([re]) => re.test(t));
  return hit ? hit[1] : BookOpen;
}

export default function HeadingIcon({ text, className = '', size = 20 }) {
  return createElement(findIcon(text), { size, className, 'aria-hidden': 'true' });
}
