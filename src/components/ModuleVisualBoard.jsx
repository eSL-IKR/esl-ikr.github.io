import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity, AlertTriangle, BookOpen, Cable, CheckCircle, ClipboardCheck,
  ClipboardList, Cpu, DatabaseBackup, FileText, Filter, Flame, Gauge, GitBranch,
  Globe, HardDrive, KeyRound, Layers, Lock, Network, Plug, Puzzle, Radio, RefreshCw, Router,
  Scale, Scissors, Search, Server, Share2, ShieldAlert, ShieldCheck, Shuffle, Terminal,
  TestTube, Wifi, Workflow, Wrench, Zap,
} from 'lucide-react';
import {
  CompareCardGrid,
  ConceptCardGrid,
  SectionBanner,
  StepFlowGrid,
} from './ModuleNoteKit';
import InteractiveModuleLab from './InteractiveModuleLab';

// Ringkasan visual pendek & mudah difahami pelajar ADTEC/JTM.
// Setiap kad guna ilustrasi tepat (public/concept-art/*.jpg) atau foto perkakasan sebenar (public/topic-photos/*.jpg).
const BOARD_DATA = {
  IKR3033: {
    tone: 'cyan',
    title: 'Fiber Optik: Lapisan, Sambung & Uji',
    subtitle: 'Ringkasan padat cara cahaya bergerak dalam gentian, bezakan SMF dengan MMF, dan langkah splicing.',
    concepts: [
      { title: 'Core & Cladding', sub: 'Laluan Cahaya', icon: Layers, tone: 'cyan', art: 'fiber-tir', desc: 'Cahaya bergerak dalam core kaca dan dipantulkan balik oleh cladding (125 um) supaya isyarat tak bocor.', tag: 'Core: 9 / 50 / 62.5 um' },
      { title: 'Fusion Splicing', sub: 'Cantuman Kekal', icon: Zap, tone: 'amber', photoKey: 'splicing', desc: 'Dua hujung kaca dicairkan dengan percikan arka elektrik (electric arc) sampai bercantum rapat. Kehilangan isyarat sangat kecil.', tag: 'Loss tipikal <= 0.1 dB' },
      { title: 'OTDR & VFL', sub: 'Alat Uji Fiber', icon: Activity, tone: 'violet', art: 'otdr-vfl', desc: 'VFL guna laser merah untuk nampak patah dekat. OTDR baca graf jarak untuk kesan splice dan rosak.', tag: '1310 / 1550 nm' },
    ],
    compare: [
      { title: 'Single-Mode (SMF)', sub: 'OS1 / OS2', badge: 'Jarak Jauh', icon: Radio, tone: 'blue', photoKey: 'fiber', points: ['Core sempit (8 hingga 10 um), satu laluan laser.', 'Sesuai untuk sambungan kampus dan WAN (> 10 km).', { text: 'Harga SFP lebih mahal.', warn: true }] },
      { title: 'Multi-Mode (MMF)', sub: 'OM1 hingga OM4', badge: 'Dalam Bangunan', icon: Network, tone: 'orange', photoKey: 'fiberpatch', points: ['Core lebih lebar (50 atau 62.5 um), guna LED / VCSEL.', 'Kos pemasangan dan transceiver lebih jimat.', { text: 'Jarak pendek sahaja (< 2 km).', warn: true }] },
    ],
    steps: [
      { title: 'Strip (Kupas)', icon: Wrench, photoKey: 'fiber', desc: 'Buang jaket luar dan coating guna fiber stripper. Jangan calarkan kaca.' },
      { title: 'Clean (Bersih)', icon: Search, photoKey: 'fiber2', desc: 'Lap hujung kaca dengan tisu bebas habuk dan alkohol IPA 99%.' },
      { title: 'Cleave (Potong)', icon: Scissors, photoKey: 'splicer2', desc: 'Potong tepat 90 darjah guna precision cleaver supaya sambungan rapat.' },
      { title: 'Splice & Uji', icon: TestTube, art: 'otdr-vfl', desc: 'Cantum dalam splicer, sarung sleeve pelindung, kemudian uji guna OPM / OTDR.' },
    ],
  },
  IKR3043: {
    tone: 'blue',
    title: 'Peranti Berwayar, Rak & Nod Akhir',
    subtitle: 'Kenali fungsi asas router, suis, firewall dan cara susun peranti kemas dalam rak 19 inci.',
    concepts: [
      { title: 'Peranti Teras LAN/WAN', sub: 'Router, Suis, Firewall', icon: Router, tone: 'blue', photoKey: 'router', desc: 'Router sambung LAN ke internet. Suis hubungkan PC dalam LAN. Firewall tapis trafik bahaya.', tag: 'Lapisan 2 & 3' },
      { title: 'Rak Pelayan 19 Inci', sub: 'Susunan U & Udara', icon: Server, tone: 'indigo', photoKey: 'serverrack', desc: 'UPS berat letak di bawah, suis dan patch panel di tengah. Biarkan ruang udara supaya tak panas.', tag: 'Unit Tinggi (U)' },
      { title: 'AP & Nod Akhir', sub: 'Patching & Firmware', icon: Wifi, tone: 'emerald', photoKey: 'ap', desc: 'Pasang Access Point, buat patching berlabel dan kemas kini firmware sebelum serah kepada pengguna.', tag: 'Ujian LED & Ping' },
    ],
    compare: [
      { title: 'Suis (Switch)', sub: 'Layer 2', badge: 'Dalam LAN', icon: Cable, tone: 'cyan', photoKey: 'switch', points: ['Hantar frame ikut alamat MAC.', 'Banyak port untuk PC, pencetak dan AP.', { text: 'Suis L2 biasa tak boleh halakan subnet berbeza.', warn: true }] },
      { title: 'Penghala (Router)', sub: 'Layer 3', badge: 'Ke WAN / Internet', icon: Router, tone: 'violet', photoKey: 'router2', points: ['Hantar paket ikut alamat IP.', 'Sambung rangkaian dalaman ke ISP / WAN.', { text: 'Port fizikal lebih sikit daripada suis.', warn: true }] },
    ],
    steps: [
      { title: 'Rancang Posisi U', icon: ClipboardList, photoKey: 'serverrack', desc: 'Letak UPS di bawah sekali supaya rak stabil dan tak berat di atas.' },
      { title: 'Kunci Bracket', icon: Wrench, photoKey: 'networkrack', desc: 'Pasang cage nut dan skru ear bracket sampai kukuh, tak senget.' },
      { title: 'Patch & Label', icon: Cable, photoKey: 'patchpanel', desc: 'Guna patch cord panjang yang sesuai dan label dua-dua hujung kabel.' },
      { title: 'Kemas Kini & Uji', icon: CheckCircle, photoKey: 'cablingrack', desc: 'Periksa lampu LED port, kemas kini firmware AP dan uji capaian PC.' },
    ],
  },
  IKR3053: {
    tone: 'teal',
    title: 'Wi-Fi, Access Point & Pengesahan EAP',
    subtitle: 'Faham beza jalur 2.4 GHz vs 5 GHz, pilih saluran tak bertindih dan kunci Wi-Fi dengan EAP.',
    concepts: [
      { title: '2.4 GHz vs 5 GHz', sub: 'Liputan vs Kelajuan', icon: Wifi, tone: 'teal', art: 'wifi-bands', desc: '2.4 GHz tembus dinding lebih jauh. 5 GHz lebih laju dan kurang sesak, tapi jarak lebih pendek.', tag: '2.4 GHz: Saluran 1, 6, 11' },
      { title: 'Antena & Kuasa Tx', sub: 'Kawalan Isyarat', icon: Radio, tone: 'cyan', photoKey: 'antenna', desc: 'Antena omnidirectional sebar semua arah; directional fokus satu arah. Laras kuasa Tx supaya tak mengganggu AP sebelah.', tag: 'Elak zon mati' },
      { title: 'EAP (802.1X)', sub: 'Log Masuk Individu', icon: KeyRound, tone: 'violet', art: 'eap-radius', desc: 'Setiap pengguna ada akaun sendiri yang disahkan oleh server RADIUS. Lebih selamat daripada satu kata laluan berkongsi.', tag: 'WPA2 / WPA3-Enterprise' },
    ],
    compare: [
      { title: 'Jalur 2.4 GHz', sub: 'Jarak Jauh', badge: 'Tembus Dinding', icon: Radio, tone: 'amber', art: 'wifi-bands', points: ['Liputan luas, sesuai untuk bangunan berdinding.', 'Hanya saluran 1, 6 dan 11 tak bertindih.', { text: 'Mudah kena gangguan Bluetooth dan microwave.', warn: true }] },
      { title: 'Jalur 5 GHz', sub: 'Kelajuan Tinggi', badge: 'Kurang Sesak', icon: Wifi, tone: 'cyan', photoKey: 'ap2', points: ['Kelajuan tinggi untuk makmal dan bilik kelas padat.', 'Banyak saluran bebas gangguan.', { text: 'Isyarat cepat lemah bila lalu dinding tebal.', warn: true }] },
    ],
    steps: [
      { title: 'Tukar Admin & IP', icon: Lock, photoKey: 'router2', desc: 'Tukar kata laluan lalai AP dan beri IP pengurusan tetap.' },
      { title: 'Set SSID & Mod', icon: Wifi, photoKey: 'ap', desc: 'Pilih mod (AP, Bridge atau Mesh) dan namakan SSID dengan jelas.' },
      { title: 'Aktifkan Keselamatan', icon: ShieldCheck, art: 'eap-radius', desc: 'Guna WPA2/WPA3 (AES) atau EAP/802.1X. Jangan guna WEP.' },
      { title: 'Tala Saluran', icon: Gauge, photoKey: 'antenna', desc: 'Pilih saluran kurang sesak dan uji kekuatan isyarat (dBm) sekitar bilik.' },
    ],
  },
  IKR3082: {
    tone: 'emerald',
    title: 'Dokumentasi Rangkaian & Pelabelan',
    subtitle: 'Rekod topologi fizikal, topologi logikal dan label port supaya senang cari masalah nanti.',
    concepts: [
      { title: 'Topologi Fizikal', sub: 'Lokasi Sebenar', icon: Network, tone: 'emerald', photoKey: 'cablingrack', desc: 'Tunjuk tempat sebenar rak, suis, laluan kabel dan port dinding di tapak kerja.', tag: 'Cari kabel putus cepat' },
      { title: 'Topologi Logikal', sub: 'Skema IP & VLAN', icon: GitBranch, tone: 'cyan', art: 'router-path', desc: 'Tunjuk alamat IP, subnet, VLAN ID dan gateway. Kekal sama walau rak dipindahkan.', tag: 'Rujukan konfigurasi' },
      { title: 'Label & Audit', sub: 'Rekod Perubahan', icon: ClipboardCheck, tone: 'indigo', photoKey: 'patchback', desc: 'Catat setiap tukar port, kemas kini firmware dan tarikh sandaran dalam satu fail audit.', tag: 'SW1-G0/1 ke PP1-P04' },
    ],
    compare: [
      { title: 'Rajah Fizikal', sub: 'Untuk Tapak', badge: 'Perkakasan', icon: Cable, tone: 'emerald', photoKey: 'patchback', points: ['Ada nombor port, label kabel dan jarak.', 'Senang juruteknik buat kerja tarik kabel di tapak.'] },
      { title: 'Rajah Logikal', sub: 'Untuk Konfigurasi', badge: 'IP & VLAN', icon: Globe, tone: 'blue', art: 'site-survey-heatmap', points: ['Ada subnet, VLAN ID dan arah laluan trafik.', 'Senang pentadbir cari punca isu sambungan.'] },
    ],
    steps: [
      { title: 'Senarai Aset', icon: ClipboardList, photoKey: 'patchpanel', desc: 'Catat model, nombor siri, MAC dan IP setiap peranti.' },
      { title: 'Lakar Rajah', icon: Network, art: 'site-survey-heatmap', desc: 'Buat kedua-dua rajah fizikal dan logikal guna simbol piawai.' },
      { title: 'Label Port', icon: FileText, photoKey: 'patchback', desc: 'Guna satu format label yang sama pada semua suis dan patch panel.' },
      { title: 'Simpan Sandaran', icon: RefreshCw, photoKey: 'cablingrack', desc: 'Kemas kini fail log dan simpan salinan backup setiap kali ubah setting.' },
    ],
  },
  IKR3063: {
    tone: 'amber',
    title: 'Ethernet Switching: MAC, VLAN & Trunk',
    subtitle: 'Cara suis belajar alamat MAC, pecahkan LAN kepada VLAN dan jaga port daripada serangan.',
    concepts: [
      { title: 'Jadual MAC', sub: 'Kerja Teras Suis', icon: Cpu, tone: 'amber', photoKey: 'switch', desc: 'Suis baca MAC sumber dalam frame dan simpan dalam jadual. Data dihantar terus ke port destinasi sahaja.', tag: 'Cekap daripada hub' },
      { title: 'VLAN (802.1Q)', sub: 'Pecah Segmen LAN', icon: Network, tone: 'blue', art: 'vlan-switch', desc: 'Satu suis fizikal boleh dibahagi kepada beberapa kumpulan logik (contoh: Kewangan dan Operasi).', tag: 'IEEE 802.1Q Tag' },
      { title: 'STP & Port Security', sub: 'Elak Gelung & Banjir', icon: Lock, tone: 'emerald', photoKey: 'networkcore', desc: 'STP sekat gelung kabel supaya trafik berulang (broadcast storm) tak lumpuhkan suis. Port Security hadkan bilangan MAC pada port.', tag: 'Mod lalai: shutdown' },
    ],
    compare: [
      { title: 'Access Port', sub: '1 VLAN Sahaja', badge: 'Untuk PC / AP', icon: Cable, tone: 'emerald', photoKey: 'patchcable', points: ['Sambung terus ke PC, pencetak atau telefon IP.', 'Tiada tag 802.1Q pada frame.', 'Arahan: switchport mode access.'] },
      { title: 'Trunk Port', sub: 'Banyak VLAN', badge: 'Antara Suis', icon: GitBranch, tone: 'violet', art: 'vlan-switch', points: ['Sambung antara suis atau ke router.', 'Tanda frame ikut VLAN ID (802.1Q).', { text: 'Native VLAN wajib sama di kedua-dua hujung.', warn: true }] },
    ],
    steps: [
      { title: 'Cipta VLAN', icon: Layers, photoKey: 'console', desc: 'Masuk config terminal, taip vlan 10 dan name Kewangan.' },
      { title: 'Set Access Port', icon: Cable, photoKey: 'patchcable', desc: 'Masukkan port PC ke VLAN berkenaan dengan switchport access vlan 10.' },
      { title: 'Buka Trunk', icon: GitBranch, photoKey: 'networkcable', desc: 'Set pautan antara suis kepada switchport mode trunk.' },
      { title: 'Semak & Simpan', icon: CheckCircle, photoKey: 'switch', desc: 'Sahkan guna show vlan brief, show interfaces trunk dan simpan konfigurasi.' },
    ],
  },
  IKR3073: {
    tone: 'indigo',
    title: 'Routing Asas: Laluan & Administrative Distance',
    subtitle: 'Bagaimana router pilih jalan terbaik antara subnet guna jadual laluan dan nilai AD.',
    concepts: [
      { title: 'Senibina Router', sub: 'LAN, WAN & Console', icon: Router, tone: 'indigo', photoKey: 'router', desc: 'Ada CPU, memori, port LAN/WAN dan port console untuk konfigurasi terus melalui kabel.', tag: 'show ip interface brief' },
      { title: 'Path Determination', sub: 'Alamat Paling Tepat', icon: Shuffle, tone: 'cyan', art: 'router-path', desc: 'Router semak jadual laluan dan pilih alamat laluan paling khusus (longest prefix match) yang sepadan dengan IP destinasi.', tag: 'show ip route' },
      { title: 'Nilai AD', sub: 'Siapa Paling Dipercayai', icon: Scale, tone: 'amber', art: 'router-path', desc: 'Lagi rendah nilai AD, lagi utama laluan itu: Connected (0), Static (1), OSPF (110), RIP (120).', tag: 'Rendah = diutamakan' },
    ],
    compare: [
      { title: 'Static Routing', sub: 'Taip Manual', badge: 'Rangkaian Kecil', icon: Lock, tone: 'blue', photoKey: 'router2', points: ['Ringan, tak makan CPU router.', 'Sesuai untuk rangkaian kecil dan default route (0.0.0.0/0).', { text: 'Kena ubah manual kalau ada link baharu.', warn: true }] },
      { title: 'Dynamic Routing', sub: 'RIP / OSPF / EIGRP', badge: 'Skala Besar', icon: Activity, tone: 'emerald', art: 'router-path', points: ['Router tukar info laluan secara automatik.', 'Auto tukar ke laluan sandaran bila kabel putus.', { text: 'Guna lebih CPU/RAM dan perlu teliti masa setting.', warn: true }] },
    ],
    steps: [
      { title: 'Set IP Port', icon: Cable, photoKey: 'console', desc: 'Masukkan IP dan subnet mask pada port LAN/WAN, kemudian no shutdown.' },
      { title: 'Tambah Laluan', icon: Router, photoKey: 'router', desc: 'Guna ip route untuk laluan statik atau aktifkan OSPF untuk dinamik.' },
      { title: 'Semak Jadual', icon: Search, art: 'router-path', desc: 'Jalankan show ip route untuk pastikan subnet destinasi wujud.' },
      { title: 'Uji Ping', icon: TestTube, photoKey: 'networkcore', desc: 'Guna ping dan traceroute antara dua PC di subnet berbeza.' },
    ],
  },
  IKR3093: {
    tone: 'cyan',
    title: 'Server, RAID & Virtualisasi',
    subtitle: 'Gabung cakera dengan RAID untuk tahan rosak, dan jalankan banyak VM atas satu server fizikal.',
    concepts: [
      { title: 'Storan RAID', sub: 'Perlindungan Cakera', icon: HardDrive, tone: 'cyan', art: 'raid-storage', desc: 'RAID 0 lajukan baca/tulis, RAID 1 buat salinan kembar, RAID 5 guna data pemulihan (pariti). Backup tetap wajib.', tag: 'RAID bukan backup' },
      { title: 'Virtualisasi (VM)', sub: 'Jimat Perkakasan', icon: Layers, tone: 'violet', photoKey: 'virtualbox', desc: 'Satu server fizikal boleh jalankan beberapa OS berbeza serentak guna hypervisor.', tag: 'Type 1 vs Type 2' },
      { title: 'Kuasa & Penyejukan', sub: 'Operasi 24/7', icon: Zap, tone: 'emerald', photoKey: 'serverrack3', desc: 'Dual PSU dan UPS pastikan server terus hidup walaupun satu bekalan kuasa terputus.', tag: 'Ujian fungsian & suhu' },
    ],
    compare: [
      { title: 'Type 1 Hypervisor', sub: 'Bare-Metal', badge: 'Produksi', icon: Server, tone: 'violet', photoKey: 'serverrack2', points: ['Dipasang terus atas perkakasan server.', 'Lebih laju dan stabil untuk pejabat atau kampus.', 'Contoh: ESXi, Proxmox VE, Hyper-V Core.'] },
      { title: 'Type 2 Hypervisor', sub: 'Hosted', badge: 'Belajar / Makmal', icon: Cpu, tone: 'blue', photoKey: 'virtualbox', points: ['Dipasang atas Windows atau Linux biasa.', 'Senang untuk latihan pelajar.', { text: 'Prestasi rendah sedikit sebab kongsi sumber OS hos.', warn: true }] },
    ],
    steps: [
      { title: 'Pasang di Rak', icon: Server, photoKey: 'server', desc: 'Kunci server dalam rak, pasang dual PSU dan kabel rangkaian.' },
      { title: 'Set RAID', icon: HardDrive, art: 'raid-storage', desc: 'Pilih RAID 1 atau RAID 5 dalam BIOS / RAID controller sebelum pasang OS.' },
      { title: 'Pasang OS / Hypervisor', icon: Layers, photoKey: 'cooler', desc: 'Pasang OS server, beri IP statik dan semak putaran kipas penyejuk.' },
      { title: 'Uji & Backup', icon: DatabaseBackup, photoKey: 'psu', desc: 'Buat ujian fungsian, ujian prestasi dan simpan snapshot sandaran awal.' },
    ],
  },
  IKR3103: {
    tone: 'blue',
    title: 'Pelayan Linux: Web, DNS, DHCP & LDAP',
    subtitle: 'Servis utama pada server Linux supaya pengguna boleh buka laman web, dapat IP auto dan log masuk berpusat.',
    concepts: [
      { title: 'Web & Reverse Proxy', sub: 'Apache / Nginx', icon: Globe, tone: 'blue', art: 'https-ssl', desc: 'Hantar laman web melalui HTTP (80) atau HTTPS (443) yang disulitkan SSL/TLS. Nginx juga imbangkan beban trafik.', tag: 'Virtual Host & SSL' },
      { title: 'DNS & DHCP', sub: 'BIND9 & ISC DHCP', icon: Share2, tone: 'cyan', art: 'dns-dhcp', desc: 'DNS tukar nama domain jadi IP. DHCP beri IP, gateway dan DNS automatik melalui proses DORA.', tag: 'Port 53 / 67 / 68' },
      { title: 'OpenLDAP', sub: 'Direktori Pengguna', icon: Server, tone: 'indigo', photoKey: 'server', desc: 'Urus akaun dan pengesahan pengguna dari satu tempat di server Linux.', tag: 'Log di /var/log/' },
    ],
    compare: [
      { title: 'HTTP (Port 80)', sub: 'Biasa', badge: 'Tak Disulitkan', icon: Globe, tone: 'amber', photoKey: 'server', points: ['Data dihantar dalam teks biasa tanpa SSL/TLS.', 'Sedikit lebih ringan sebab tiada proses enkripsi.', { text: 'Bahaya untuk kata laluan atau maklumat peribadi.', warn: true }] },
      { title: 'HTTPS (Port 443)', sub: 'SSL / TLS', badge: 'Selamat', icon: Lock, tone: 'emerald', art: 'https-ssl', points: ['Data disulitkan antara pelayar dan server.', 'Identiti server disahkan oleh sijil digital (CA).', { text: 'Perlu pasang dan perbaharui sijil TLS.', warn: true }] },
    ],
    steps: [
      { title: 'Pasang Web Server', icon: Globe, photoKey: 'serverrack2', desc: 'Setup Apache atau Nginx, virtual host dan aktifkan SSL/TLS.' },
      { title: 'Set DNS BIND9', icon: Search, art: 'dns-dhcp', desc: 'Tulis fail zon untuk terjemah nama domain kepada alamat IP.' },
      { title: 'Aktifkan DHCP ISC', icon: Share2, art: 'dns-dhcp', desc: 'Isi julat IP, gateway dan DNS supaya klien dapat IP ikut aliran DORA.' },
      { title: 'OpenLDAP & Log', icon: FileText, art: 'https-ssl', desc: 'Sambungkan akaun berpusat dan semak access/error log secara berkala.' },
    ],
  },
  IKR3113: {
    tone: 'violet',
    title: 'Pemantauan NMS, SNMP & Storan NAS',
    subtitle: 'Kesan masalah rangkaian awal guna dashboard NMS dan simpan fail bersama di NAS ber-RAID.',
    concepts: [
      { title: '5 Jenis NMS (FCAPS)', sub: 'Fault hingga Security', icon: Activity, tone: 'violet', photoKey: 'zabbix', desc: 'Pantau kerosakan, perubahan config, akaun pengguna, prestasi dan keselamatan secara masa nyata.', tag: 'Zabbix / Nagios / PRTG' },
      { title: 'SNMP dalam NMS', sub: 'UDP 161 & Trap 162', icon: Plug, tone: 'cyan', photoKey: 'nagios', desc: 'Manager tarik data dari Agent dan pangkalan MIB. Bila ada kerosakan, Agent terus hantar Trap.', tag: 'Amaran automatik' },
      { title: 'NAS & RAID', sub: 'Storan Berpusat', icon: HardDrive, tone: 'emerald', photoKey: 'nas', desc: 'Kongsi fail dan simpan backup melalui rangkaian (contoh: TrueNAS SCALE) dengan kawalan hak akses.', tag: 'RAID 0 / 1 / 5' },
    ],
    compare: [
      { title: 'RAID 1 (Mirroring)', sub: 'Min. 2 Cakera', badge: 'Salinan 1:1', icon: HardDrive, tone: 'cyan', art: 'raid-storage', points: ['Data disalin sama ke dua cakera.', 'Tahan rosak 1 cakera tanpa hilang fail.', { text: 'Ruang boleh guna cuma 50%.', warn: true }] },
      { title: 'RAID 5 (Pariti)', sub: 'Min. 3 Cakera', badge: 'Lebih Jimat', icon: Server, tone: 'violet', photoKey: 'nas2', points: ['Pariti dikongsi merentas semua cakera.', 'Ruang boleh guna ialah (N - 1) cakera.', { text: 'Masa rebuild lebih lama jika cakera rosak.', warn: true }] },
    ],
    steps: [
      { title: 'Identify (Kesan)', icon: AlertTriangle, photoKey: 'zabbix', desc: 'Terima amaran dari dashboard NMS, e-mel atau laporan pengguna.' },
      { title: 'Diagnose (Cari Punca)', icon: Search, photoKey: 'nagios', desc: 'Semak bacaan SNMP, log trafik dan perubahan konfigurasi terakhir.' },
      { title: 'Respond (Baiki)', icon: Wrench, art: 'network-automation', desc: 'Rollback konfigurasi atau ganti kabel/peranti yang gagal.' },
      { title: 'Sandar di NAS', icon: DatabaseBackup, photoKey: 'nas3', desc: 'Rekod laporan insiden dan simpan backup konfigurasi ke dalam NAS.' },
    ],
  },
  IKR3122: {
    tone: 'indigo',
    title: 'Tinjauan Tapak (Site Survey) & Pelan WLAN',
    subtitle: 'Periksa keadaan tapak, ukur liputan Wi-Fi guna heatmap dan sediakan lukisan rangkaian sebelum pasang.',
    concepts: [
      { title: 'Tinjauan Tapak', sub: 'Fizikal & Piawaian', icon: ClipboardList, tone: 'indigo', art: 'site-survey-heatmap', desc: 'Semak struktur bangunan, suhu bilik ideal (21 hingga 24 C), kuasa/UPS serta patuh TIA/EIA-568, MS IEC 60364 dan MCMC.', tag: 'Site Survey Checklist' },
      { title: 'Liputan Wi-Fi & Heatmap', sub: 'Elak Dead Zone', icon: Wifi, tone: 'cyan', art: 'wifi-bands', desc: 'Ukur kekuatan isyarat dengan pengimbas Wi-Fi. Pasang AP sekitar tinggi 2.5 hingga 3.0 meter.', tag: 'Saluran 1, 6, 11' },
      { title: 'Skop Kerja & Pelan', sub: 'Laporan Rasmi', icon: FileText, tone: 'emerald', photoKey: 'serverrack3', desc: 'Lengkapkan skop kerja, pelan lantai lokasi rak/AP dan borang ringkasan laporan sebelum mula pemasangan.', tag: 'Dokumen serahan' },
    ],
    compare: [
      { title: 'Tinjauan Berwayar', sub: 'Kabel & Rak', badge: 'Fizikal', icon: Cable, tone: 'blue', photoKey: 'cablingrack', points: ['Ukur laluan conduit, jarak kabel Ethernet dan fiber.', 'Semak ruang rak, aliran udara dan kapasiti soket/UPS.', 'Ikut standard TIA/EIA-568 & MS IEC 60364.'] },
      { title: 'Tinjauan Tanpa Wayar', sub: 'WLAN & AP', badge: 'Heatmap Radio', icon: Wifi, tone: 'emerald', art: 'site-survey-heatmap', points: ['Petakan isyarat Wi-Fi untuk kesan dead zone.', 'Ambil kira dinding tebal, gangguan EMI dan jumlah pengguna.', 'Rancang tinggi AP antara 2.5 hingga 3.0 meter.'] },
    ],
    steps: [
      { title: 'Periksa Tapak', icon: ClipboardCheck, photoKey: 'serverrack3', desc: 'Semak ruang kerja, kebersihan, sokongan dinding dan suhu 21 hingga 24 C.' },
      { title: 'Semak Kabel & Kuasa', icon: Plug, photoKey: 'cablingrack', desc: 'Pastikan laluan conduit, bilangan soket dan sokongan UPS cukup.' },
      { title: 'Buat Heatmap Wi-Fi', icon: Wifi, art: 'site-survey-heatmap', desc: 'Imbas liputan Wi-Fi dan tanda lokasi terbaik untuk setiap AP.' },
      { title: 'Siapkan Laporan', icon: FileText, photoKey: 'ap2', desc: 'Serah pelan susun atur, lukisan rangkaian dan borang ringkasan.' },
    ],
  },
  IKR3133: {
    tone: 'rose',
    title: 'Firewall, Zon DMZ & NAT/PAT',
    subtitle: 'Tapis trafik masuk/keluar, asingkan server awam dalam DMZ dan kenali 4 jenis firewall utama.',
    concepts: [
      { title: '7 Elemen Dasar', sub: 'Polisi Firewall', icon: Flame, tone: 'rose', photoKey: 'firewall', desc: 'Kawalan akses, tapis trafik, IPS, log, VPN, peraturan inbound/outbound dan laporan audit.', tag: 'Sekat port 23 (Telnet)' },
      { title: '4 Jenis Firewall', sub: 'Dari Ringan ke NGFW', icon: ShieldCheck, tone: 'amber', art: 'firewall-dmz', desc: 'Packet Filtering, Stateful Inspection, Proxy/Aplikasi dan Next-Generation Firewall (NGFW).', tag: 'Lapisan 3 hingga 7' },
      { title: 'Zon DMZ & NAT/PAT', sub: 'Pertahanan Berlapis', icon: Lock, tone: 'cyan', art: 'firewall-dmz', desc: 'Letak server web/mel/DNS dalam zon DMZ supaya penyerang tak boleh terus masuk ke LAN dalaman.', tag: 'Firewall 2 peringkat' },
    ],
    compare: [
      { title: 'Packet Filtering', sub: 'Tapis Header', badge: 'Ringan', icon: Filter, tone: 'amber', photoKey: 'firewall', points: ['Semak IP, port dan protokol sahaja.', 'Pantas dan sesuai untuk rangkaian kecil.', { text: 'Tak periksa isi paket, senang kena IP spoofing.', warn: true }] },
      { title: 'NGFW', sub: 'Next-Gen Firewall', badge: 'Lengkap', icon: ShieldCheck, tone: 'emerald', photoKey: 'firewallrack', points: ['Gabung firewall, IPS, DPI, antivirus dan VPN.', 'Kenal pasti aplikasi dan identiti pengguna.', { text: 'Kos tinggi dan perlu konfigurasi teliti.', warn: true }] },
    ],
    steps: [
      { title: 'Bahagi Zon', icon: Network, art: 'firewall-dmz', desc: 'Asingkan Internet (untrusted), DMZ dan LAN dalaman (trusted).' },
      { title: 'Tulis Rule', icon: Filter, photoKey: 'firewall', desc: 'Benarkan trafik yang perlu sahaja (prinsip least privilege).' },
      { title: 'Set NAT / PAT', icon: Shuffle, art: 'router-path', desc: 'Tukarkan IP peribadi dalaman kepada IP awam untuk akses keluar.' },
      { title: 'Semak Log', icon: Activity, photoKey: 'zabbix', desc: 'Pantau cubaan serangan dan simpan laporan audit berkala.' },
    ],
  },
  IKR3143: {
    tone: 'red',
    title: 'Pengukuhan Keselamatan Rangkaian',
    subtitle: 'Tutup servis tak perlu, jaga 5 rukun keselamatan dan lindungi rangkaian dari manusia, proses serta teknologi.',
    concepts: [
      { title: '5 Rukun Keselamatan', sub: 'Asas Perlindungan', icon: ShieldCheck, tone: 'rose', art: 'security-hardening', desc: 'Kerahsiaan, Integriti, Ketersediaan, Pengesahan dan Bukan Penafian. Semua saling melengkapi.', tag: 'PDPA & ISO/IEC 27001' },
      { title: 'Tutup Pintu Serangan', sub: 'Attack Surface', icon: ShieldAlert, tone: 'amber', art: 'firewall-dmz', desc: 'Tutup servis dan port tak guna untuk kecilkan pintu masuk terbuka bagi penggodam. Tukar kata laluan asal dan pasang kemas kini.', tag: 'Kerja berterusan' },
      { title: '2FA & RBAC', sub: 'Kawalan Akses', icon: KeyRound, tone: 'violet', art: 'eap-radius', desc: 'Gandingkan kata laluan dengan kod telefon/biometrik (2FA) dan beri akses ikut jawatan sahaja (RBAC).', tag: 'Manusia · Proses · Tech' },
    ],
    compare: [
      { title: 'IDS', sub: 'Mengesan Sahaja', badge: 'Amaran', icon: Search, tone: 'cyan', photoKey: 'zabbix', points: ['Baca salinan trafik dan hantar amaran.', 'Tak mengganggu kelajuan trafik harian.', { text: 'Tak sekat serangan secara automatik.', warn: true }] },
      { title: 'IPS', sub: 'Mengesan & Menyekat', badge: 'Sekat Terus', icon: ShieldCheck, tone: 'emerald', art: 'firewall-dmz', points: ['Duduk terus dalam laluan trafik (inline).', 'Boleh gugurkan paket serangan serta-merta.', { text: 'Kena tala elok supaya tak sekat trafik sah.', warn: true }] },
    ],
    steps: [
      { title: 'Nilai Risiko', icon: ClipboardCheck, art: 'security-hardening', desc: 'Senaraikan port terbuka, akaun tak guna dan kelemahan sedia ada.' },
      { title: 'Patch & Matikan Servis', icon: RefreshCw, art: 'network-automation', desc: 'Kemas kini OS/firmware dan tutup perkhidmatan yang tak diperlukan.' },
      { title: 'Kuatkan Akses', icon: Lock, art: 'eap-radius', desc: 'Aktifkan 2FA, RBAC dan penyulitan HTTPS / TLS / VPN.' },
      { title: 'Audit & Backup', icon: DatabaseBackup, art: 'raid-storage', desc: 'Semak log berkala dan uji backup supaya boleh pulih kalau kena ransomware.' },
    ],
  },
  IKR3153: {
    tone: 'cyan',
    title: 'Automasi Rangkaian: Python, Ansible & Git',
    subtitle: 'Urus banyak suis dan router serentak guna skrip supaya kerja lebih pantas dan kurang salah taip.',
    concepts: [
      { title: 'Python & Regex', sub: 'Skrip & SSH', icon: Terminal, tone: 'cyan', art: 'network-automation', desc: 'Guna loop, function, Regex dan Netmiko/Paramiko untuk jalankan arahan SSH ke banyak peranti sekali gus.', tag: 'Python · Bash · Perl' },
      { title: 'Ansible (YAML)', sub: 'Automasi Tanpa Ejen', icon: Workflow, tone: 'violet', art: 'network-automation', desc: 'Tulis playbook YAML ringkas untuk seragamkan config banyak peranti. Alternatif lain: Puppet, Chef, Terraform.', tag: 'Playbook YAML' },
      { title: 'API, YANG & Git', sub: 'Model & Versi', icon: GitBranch, tone: 'emerald', art: 'dns-dhcp', desc: 'Guna REST API atau YANG/NETCONF untuk ubah setting berstruktur, dan Git untuk simpan sejarah rollback.', tag: 'Commit & Rollback' },
    ],
    compare: [
      { title: 'Manual CLI', sub: 'Satu demi Satu', badge: '1-2 Peranti', icon: Terminal, tone: 'amber', photoKey: 'console', points: ['Cepat untuk ujian kecil atas satu peranti.', 'Tak perlu tulis skrip awal.', { text: 'Lambat dan senang silap taip bila banyak peranti.', warn: true }] },
      { title: 'Automasi Skrip', sub: 'Python / Ansible', badge: 'Skala Besar', icon: Workflow, tone: 'cyan', art: 'network-automation', points: ['Tetapan seragam untuk puluhan suis dan router.', 'Sejarah perubahan mudah disemak dan rollback di Git.'] },
    ],
    steps: [
      { title: 'Buat Inventori', icon: ClipboardList, photoKey: 'networkrack', desc: 'Senaraikan IP dan kumpulan peranti dalam fail inventory.' },
      { title: 'Tulis Playbook', icon: Terminal, art: 'network-automation', desc: 'Sediakan skrip Python atau playbook YAML yang ringkas.' },
      { title: 'Uji di Makmal', icon: TestTube, photoKey: 'virtualbox', desc: 'Uji pada VM/simulasi dahulu melalui SSH atau REST API.' },
      { title: 'Simpan di Git', icon: GitBranch, photoKey: 'serverrack2', desc: 'Commit kod supaya boleh patah balik bila berlaku ralat.' },
    ],
  },
  IKR3163: {
    tone: 'violet',
    title: 'IPv4, VLSM, IPv6 & Keselamatan End Node',
    subtitle: 'Kira subnet guna logik AND, faham migrasi ke IPv6 dan kukuhkan keselamatan komputer pengguna.',
    concepts: [
      { title: 'IPv4 & VLSM', sub: '32-bit & Logik AND', icon: Network, tone: 'violet', art: 'ipv4-ipv6-endnode', desc: 'Subnet mask pisahkan bahagian rangkaian dan peranti. Kiraan binari AND cari alamat rangkaian; VLSM elak pembaziran IP.', tag: 'Mulakan subnet terbesar' },
      { title: 'IPv6 (128-bit)', sub: 'Ruang Alamat Luas', icon: Globe, tone: 'cyan', art: 'ipv4-ipv6-endnode', desc: 'Selesaikan kekurangan alamat IPv4. Guna unicast, multicast dan anycast (tiada broadcast).', tag: 'Tak perlu NAT' },
      { title: 'Hardening End Node', sub: 'Lindungi PC Klien', icon: ShieldCheck, tone: 'emerald', art: 'security-hardening', desc: 'Pastikan OS pengguna sentiasa dikemas kini, antivirus aktif dan akses luar yang pelik disekat.', tag: 'Tutup celah awal' },
    ],
    compare: [
      { title: 'IPv4', sub: '32-bit', badge: 'Meluas', icon: Network, tone: 'blue', art: 'router-path', points: ['Format 4 oktet (contoh: 192.168.1.10/24).', 'Ada unicast, broadcast dan multicast.', { text: 'Alamat terhad, perlu VLSM dan NAT.', warn: true }] },
      { title: 'IPv6', sub: '128-bit', badge: 'Masa Hadapan', icon: Globe, tone: 'violet', art: 'ipv4-ipv6-endnode', points: ['Format heksadesimal (contoh: 2001:db8::1).', 'Alamat amat luas, tak perlukan NAT.', 'Tiada broadcast (guna multicast).'] },
    ],
    steps: [
      { title: 'Semak Simptom', icon: Search, art: 'ipv4-ipv6-endnode', desc: 'Kenal pasti skop masalah dan jenis IP (awam, peribadi atau link-local).' },
      { title: 'Uji L1 hingga L7', icon: Layers, photoKey: 'console', desc: 'Periksa kabel/LED, pengiraan subnet, ping 127.0.0.1, gateway dan DNS.' },
      { title: 'Kukuhkan PC', icon: ShieldCheck, art: 'security-hardening', desc: 'Pasang patch OS, kemas kini antivirus dan aktifkan firewall hos.' },
      { title: 'Rekod Masalah', icon: CheckCircle, photoKey: 'cablingrack', desc: 'Sahkan sambungan pulih dan catat punca dalam log penyelenggaraan.' },
    ],
  },
};

function ModuleDiagramSvg({ moduleCode }) {
  const mkId = `arr-${moduleCode}`;

  const defs = (
    <defs>
      <marker id={mkId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="#67e8f9" />
      </marker>
    </defs>
  );

  const box = (x, y, w, h, stroke, fill, title, sub, tag = '') => (
    <g key={`${x}-${y}-${title}`}>
      <rect x={x} y={y} width={w} height={h} rx="11" fill={fill} stroke={stroke} strokeWidth="2" />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2 + 4)} textAnchor="middle" fill="#f8fafc" fontSize="12.5" fontWeight="700">{title}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle" fill="#cbd5e1" fontSize="10.2">{sub}</text>}
      {tag && (
        <g>
          <rect x={x + 12} y={y - 10} width={Math.max(46, tag.length * 6.4 + 12)} height="16" rx="8" fill="#0f172a" stroke={stroke} strokeWidth="1.2" />
          <text x={x + 12 + Math.max(46, tag.length * 6.4 + 12) / 2} y={y + 1.5} textAnchor="middle" fill={stroke} fontSize="8.8" fontWeight="700">{tag}</text>
        </g>
      )}
    </g>
  );

  const link = (x1, y1, x2, y2, color = '#67e8f9', label = '', dashed = false) => {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    return (
      <g key={`${x1}-${y1}-${x2}-${y2}-${label}`}>
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={color}
          strokeWidth="2.4"
          strokeDasharray={dashed ? '5 4' : undefined}
          markerEnd={`url(#${mkId})`}
        />
        {label && (
          <g>
            <rect x={mx - label.length * 3.4 - 6} y={my - 19} width={label.length * 6.8 + 12} height="15" rx="4" fill="#0b1224" stroke={color} strokeOpacity="0.45" strokeWidth="1" />
            <text x={mx} y={my - 8.5} textAnchor="middle" fill={color} fontSize="9.3" fontWeight="700">{label}</text>
          </g>
        )}
      </g>
    );
  };

  const wrap = (ariaLabel, content, vb = '0 0 760 220') => (
    <div className="rounded-2xl border border-slate-700/80 bg-[#0b1224] p-4 overflow-x-auto">
      <svg
        viewBox={vb}
        className="w-full min-w-[560px] h-auto block"
        style={{ fontFamily: "'IBM Plex Sans', sans-serif" }}
        role="img"
        aria-label={ariaLabel}
      >
        {defs}
        {content}
      </svg>
    </div>
  );

  if (moduleCode === 'IKR3033') {
    return (
      <div className="rounded-2xl border border-slate-700/80 bg-[#0b1224] p-4 overflow-x-auto">
        <svg
          viewBox="0 0 720 260"
          className="w-full min-w-[520px] h-auto block"
          style={{ fontFamily: "'IBM Plex Sans', sans-serif" }}
          role="img"
          aria-label="Rajah potongan memanjang kabel gentian optik lima lapisan"
        >
          <defs>
            <linearGradient id="fb-jacket" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="45%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="fb-kevlar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="45%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <linearGradient id="fb-buffer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="45%" stopColor="#6d28d9" />
              <stop offset="100%" stopColor="#3b0764" />
            </linearGradient>
            <linearGradient id="fb-cladding" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#082f49" />
            </linearGradient>
            <linearGradient id="fb-core" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#164e63" />
              <stop offset="50%" stopColor="#083344" />
              <stop offset="100%" stopColor="#04202b" />
            </linearGradient>
            <marker id="fb-ray-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,1 L8,5 L0,9 Z" fill="#fde047" />
            </marker>
          </defs>
          <rect x="36" y="76" width="144" height="108" fill="url(#fb-jacket)" />
          <ellipse cx="36" cy="130" rx="14" ry="54" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          <ellipse cx="180" cy="130" rx="12" ry="54" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
          <rect x="180" y="88" width="100" height="84" fill="url(#fb-kevlar)" />
          <g stroke="#fde68a" strokeOpacity="0.32" strokeWidth="1.5">
            <line x1="190" y1="90" x2="215" y2="170" />
            <line x1="210" y1="90" x2="235" y2="170" />
            <line x1="230" y1="90" x2="255" y2="170" />
            <line x1="250" y1="90" x2="275" y2="170" />
            <line x1="215" y1="90" x2="190" y2="170" />
            <line x1="235" y1="90" x2="210" y2="170" />
            <line x1="255" y1="90" x2="230" y2="170" />
          </g>
          <ellipse cx="280" cy="130" rx="10" ry="42" fill="#451a03" stroke="#f59e0b" strokeWidth="1.2" />
          <rect x="280" y="100" width="100" height="60" fill="url(#fb-buffer)" />
          <ellipse cx="380" cy="130" rx="8" ry="30" fill="#2e1065" stroke="#a78bfa" strokeWidth="1.2" />
          <rect x="380" y="110" width="125" height="40" fill="url(#fb-cladding)" />
          <ellipse cx="505" cy="130" rx="6" ry="20" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.2" />
          <rect x="505" y="118" width="160" height="24" fill="url(#fb-core)" stroke="#67e8f9" strokeWidth="1.6" />
          <ellipse cx="665" cy="130" rx="4" ry="12" fill="#0e7490" stroke="#67e8f9" strokeWidth="1.4" />
          <polyline
            points="508,130 530,122 556,138 582,122 608,138 634,122 658,130 692,130"
            fill="none" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
            markerEnd="url(#fb-ray-arrow)"
          />
          <line x1="108" y1="76" x2="108" y2="44" stroke="#94a3b8" strokeWidth="1.4" />
          <circle cx="108" cy="76" r="3" fill="#cbd5e1" />
          <text x="108" y="25" textAnchor="middle" fill="#f1f5f9" fontSize="12" fontWeight="700">Outer Jacket</text>
          <text x="108" y="39" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Perlindungan luar (PVC)</text>
          <line x1="330" y1="100" x2="330" y2="44" stroke="#a78bfa" strokeWidth="1.4" />
          <circle cx="330" cy="100" r="3" fill="#c4b5fd" />
          <text x="330" y="25" textAnchor="middle" fill="#ddd6fe" fontSize="12" fontWeight="700">Buffer / Coating</text>
          <text x="330" y="39" textAnchor="middle" fill="#94a3b8" fontSize="10.5">~250 um (polimer)</text>
          <line x1="585" y1="118" x2="585" y2="44" stroke="#67e8f9" strokeWidth="1.4" />
          <circle cx="585" cy="118" r="3" fill="#67e8f9" />
          <text x="585" y="25" textAnchor="middle" fill="#67e8f9" fontSize="12" fontWeight="700">Core (9 / 50 / 62.5 um)</text>
          <text x="585" y="39" textAnchor="middle" fill="#fde047" fontSize="10.5">Laluan cahaya</text>
          <line x1="230" y1="172" x2="230" y2="210" stroke="#f59e0b" strokeWidth="1.4" />
          <circle cx="230" cy="172" r="3" fill="#fbbf24" />
          <text x="230" y="226" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">Kevlar</text>
          <text x="230" y="241" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Tahan tarikan</text>
          <line x1="442" y1="150" x2="442" y2="210" stroke="#38bdf8" strokeWidth="1.4" />
          <circle cx="442" cy="150" r="3" fill="#38bdf8" />
          <text x="442" y="226" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="700">Cladding (125 um)</text>
          <text x="442" y="241" textAnchor="middle" fill="#94a3b8" fontSize="10.5">Pantulan dalaman (TIR)</text>
        </svg>
      </div>
    );
  }

  if (moduleCode === 'IKR3043') {
    return wrap('Rajah topologi rangkaian berwayar dan susunan rak pelayan 19 inci', <>
      <rect x="24" y="22" width="166" height="178" rx="10" fill="#0f172a" stroke="#60a5fa" strokeWidth="2" />
      <text x="107" y="40" textAnchor="middle" fill="#93c5fd" fontSize="11" fontWeight="700">RAK PELAYAN 19 INCI</text>
      <rect x="38" y="50" width="138" height="24" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2" />
      <text x="107" y="66" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">Patch Panel 24-Port</text>
      <rect x="38" y="81" width="138" height="24" rx="5" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="1.2" />
      <text x="107" y="97" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">Switch Managed (L2)</text>
      <rect x="38" y="112" width="138" height="24" rx="5" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.2" />
      <text x="107" y="128" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">Router / Firewall</text>
      <rect x="38" y="143" width="138" height="44" rx="5" fill="#2a220c" stroke="#fbbf24" strokeWidth="1.2" />
      <text x="107" y="163" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">UPS (Unit Kuasa Bawah)</text>
      <text x="107" y="177" textAnchor="middle" fill="#94a3b8" fontSize="9">Berat di bawah untuk stabil</text>
      {box(252, 82, 118, 60, '#38bdf8', '#0f2342', 'ISP / WAN', 'Internet Awam')}
      {box(418, 82, 122, 60, '#818cf8', '#1e1b4b', 'Router + FW', 'Gateway & NAT', 'L3')}
      {box(592, 26, 142, 56, '#34d399', '#0a2e22', 'PC / Nod Akhir', 'Kabel UTP Cat6')}
      {box(592, 138, 142, 56, '#2dd4bf', '#083344', 'Access Point', 'Wi-Fi 2.4 / 5 GHz')}
      {link(190, 112, 252, 112, '#60a5fa', 'Rack')}
      {link(370, 112, 418, 112, '#38bdf8', 'WAN')}
      {link(540, 102, 592, 54, '#34d399', 'LAN')}
      {link(540, 122, 592, 166, '#2dd4bf', 'PoE')}
    </>);
  }

  if (moduleCode === 'IKR3053') {
    return wrap('Rajah Wireless Access Point, saluran 2.4 dan 5 GHz serta pengesahan EAP', <>
      {box(24, 30, 140, 62, '#fbbf24', '#2a220c', '2.4 GHz Klien', 'Saluran 1 / 6 / 11', 'Luas')}
      {box(24, 124, 140, 62, '#38bdf8', '#0f2342', '5 GHz Klien', 'Kelajuan Tinggi', 'Pantas')}
      {box(228, 76, 140, 64, '#2dd4bf', '#083344', 'Access Point', 'WPA2 / WPA3 / EAP', 'AP')}
      {box(426, 76, 132, 64, '#818cf8', '#1e1b4b', 'Switch PoE', 'Kuasa & Data', '802.3af')}
      {box(610, 76, 126, 64, '#a78bfa', '#2e1065', 'RADIUS Server', '802.1X Auth', 'EAP')}
      {link(164, 61, 228, 98, '#fbbf24', 'RF')}
      {link(164, 155, 228, 118, '#38bdf8', 'RF')}
      {link(368, 108, 426, 108, '#2dd4bf', 'Cat6')}
      {link(558, 108, 610, 108, '#a78bfa', 'Auth')}
    </>);
  }

  if (moduleCode === 'IKR3063') {
    return wrap('Rajah VLAN 10, VLAN 20, Trunk 802.1Q dan Inter-VLAN Routing (ROAS)', <>
      {box(20, 26, 136, 58, '#38bdf8', '#0f2342', 'VLAN 10', 'Access · Kewangan')}
      {box(20, 134, 136, 58, '#fb923c', '#2a1810', 'VLAN 20', 'Access · Operasi')}
      {box(210, 78, 122, 64, '#a78bfa', '#1e1b4b', 'Switch A', 'Jadual MAC · L2')}
      {box(442, 78, 122, 64, '#a78bfa', '#1e1b4b', 'Switch B', 'STP + Port Sec')}
      {box(634, 78, 108, 64, '#34d399', '#0a2e22', 'Router', 'ROAS L3', 'G0/0.10')}
      {link(156, 55, 210, 98, '#38bdf8', 'UNTAG')}
      {link(156, 163, 210, 122, '#fb923c', 'UNTAG')}
      {link(332, 110, 442, 110, '#67e8f9', 'Trunk 802.1Q')}
      {link(564, 110, 634, 110, '#34d399', 'ROAS')}
    </>);
  }

  if (moduleCode === 'IKR3073') {
    return wrap('Rajah laluan penghalaan antara subnet dengan Administrative Distance', <>
      {box(20, 74, 136, 66, '#38bdf8', '#0f2342', 'LAN A', '192.168.10.0/24')}
      {box(212, 74, 130, 66, '#818cf8', '#1e1b4b', 'Router R1', 'ip route / OSPF', 'AD: S=1')}
      {box(418, 74, 130, 66, '#818cf8', '#1e1b4b', 'Router R2', 'Next-Hop L3', 'OSPF=110')}
      {box(604, 74, 136, 66, '#34d399', '#0a2e22', 'LAN B', '192.168.20.0/24')}
      {link(156, 107, 212, 107, '#38bdf8', 'GW .1')}
      {link(342, 107, 418, 107, '#a78bfa', '10.0.0.0/30')}
      {link(548, 107, 604, 107, '#34d399', 'GW .1')}
      <rect x="212" y="162" width="336" height="36" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
      <text x="380" y="184" textAnchor="middle" fill="#cbd5e1" fontSize="10.8" fontWeight="700">AD: Connected (0) &lt; Static (1) &lt; OSPF (110) &lt; RIP (120)</text>
    </>);
  }

  if (moduleCode === 'IKR3082') {
    return wrap('Rajah kitaran dokumentasi rangkaian fizikal dan logikal', <>
      {box(24, 72, 146, 68, '#34d399', '#0a2e22', '1. Inventori', 'Model, Siri, MAC/IP')}
      {box(212, 26, 152, 62, '#38bdf8', '#0f2342', '2A. Rajah Fizikal', 'Rak, Port & Kabel')}
      {box(212, 126, 152, 62, '#818cf8', '#1e1b4b', '2B. Rajah Logikal', 'Subnet, VLAN & IP')}
      {box(408, 72, 146, 68, '#fbbf24', '#2a220c', '3. Pelabelan', 'SW1-G0/1 ke PP1-P4')}
      {box(594, 72, 146, 68, '#a78bfa', '#2e1065', '4. Rekod & Audit', 'Log & Sandaran')}
      {link(170, 96, 212, 57, '#38bdf8')}
      {link(170, 116, 212, 157, '#818cf8')}
      {link(364, 57, 408, 96, '#fbbf24')}
      {link(364, 157, 408, 116, '#fbbf24')}
      {link(554, 106, 594, 106, '#a78bfa', 'Simpan')}
    </>);
  }

  if (moduleCode === 'IKR3093') {
    return wrap('Rajah lapisan pelayan fizikal, RAID, Type 1 Hypervisor dan mesin maya', <>
      <rect x="38" y="20" width="684" height="50" rx="10" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2" />
      <text x="160" y="50" textAnchor="middle" fill="#e9d5ff" fontSize="12" fontWeight="700">VM 1 · Web / DNS</text>
      <text x="380" y="50" textAnchor="middle" fill="#e9d5ff" fontSize="12" fontWeight="700">VM 2 · OpenLDAP / DHCP</text>
      <text x="600" y="50" textAnchor="middle" fill="#e9d5ff" fontSize="12" fontWeight="700">VM 3 · Pemantauan NMS</text>
      <rect x="38" y="82" width="684" height="36" rx="8" fill="#0f2342" stroke="#38bdf8" strokeWidth="1.8" />
      <text x="380" y="105" textAnchor="middle" fill="#bae6fd" fontSize="12" fontWeight="700">HYPERVISOR TYPE 1 (Bare-Metal: ESXi / Proxmox / Hyper-V Core)</text>
      <rect x="38" y="130" width="332" height="44" rx="8" fill="#0a2e22" stroke="#34d399" strokeWidth="1.6" />
      <text x="204" y="156" textAnchor="middle" fill="#a7f3d0" fontSize="11.5" fontWeight="700">Storan RAID 1 / RAID 5</text>
      <rect x="390" y="130" width="332" height="44" rx="8" fill="#2a220c" stroke="#fbbf24" strokeWidth="1.6" />
      <text x="556" y="156" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="700">Dual Redundant PSU + UPS</text>
      <text x="380" y="198" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontWeight="700">Ujian: Fungsian · Prestasi · Keselamatan OS + Sandaran</text>
    </>);
  }

  if (moduleCode === 'IKR3103') {
    return wrap('Rajah seni bina Linux Network Operating System', <>
      {box(20, 78, 124, 62, '#38bdf8', '#0f2342', 'Pelayar Klien', 'HTTP / HTTPS')}
      {box(196, 78, 152, 62, '#818cf8', '#1e1b4b', 'Reverse Proxy', 'Nginx / Apache', '443 SSL')}
      {box(418, 22, 146, 52, '#34d399', '#0a2e22', 'DNS · BIND9', 'Domain ke IP (53)')}
      {box(418, 86, 146, 52, '#fbbf24', '#2a220c', 'DHCP · ISC', 'DORA (UDP 67/68)')}
      {box(418, 150, 146, 52, '#a78bfa', '#2e1065', 'OpenLDAP', 'Direktori & Auth')}
      {box(608, 78, 132, 62, '#fb7185', '#34131c', 'Log & Pantau', '/var/log/apache2')}
      {link(144, 109, 196, 109, '#38bdf8', 'TLS')}
      {link(348, 94, 418, 48, '#34d399')}
      {link(348, 109, 418, 112, '#fbbf24')}
      {link(348, 124, 418, 176, '#a78bfa')}
      {link(564, 112, 608, 112, '#fb7185', 'Audit')}
    </>);
  }

  if (moduleCode === 'IKR3113') {
    return wrap('Rajah NMS SNMP Manager/Agent/MIB dan storan rangkaian NAS RAID', <>
      {box(22, 32, 160, 62, '#a78bfa', '#2e1065', 'SNMP Manager', 'Nagios / Zabbix / PRTG', 'NMS')}
      {box(262, 32, 156, 62, '#38bdf8', '#0f2342', 'SNMP Agent + MIB', 'Router / Switch / FW')}
      {box(504, 32, 232, 62, '#fbbf24', '#2a220c', '5 Jenis NMS (FCAPS)', 'Fault · Config · Acc · Perf · Sec')}
      {box(22, 132, 224, 62, '#34d399', '#0a2e22', 'NAS (TrueNAS SCALE)', 'Kongsi Fail & Hak Akses')}
      {box(322, 132, 210, 62, '#2dd4bf', '#083344', 'Tatasusunan RAID', 'RAID 0 / RAID 1 / RAID 5')}
      {box(600, 132, 136, 62, '#fb7185', '#34131c', 'Amaran / Log', 'E-mel / SMS')}
      {link(182, 54, 262, 54, '#67e8f9', 'UDP 161')}
      {link(262, 74, 182, 74, '#fbbf24', 'Trap 162')}
      {link(418, 63, 504, 63, '#fbbf24')}
      {link(246, 163, 322, 163, '#34d399', 'Blok')}
      {link(532, 163, 600, 163, '#fb7185', 'Status')}
    </>);
  }

  if (moduleCode === 'IKR3122') {
    return wrap('Rajah pelan tinjauan tapak (site survey) dan liputan heatmap WLAN', <>
      <rect x="24" y="20" width="440" height="178" rx="10" fill="#0f172a" stroke="#60a5fa" strokeWidth="1.8" />
      <text x="244" y="38" textAnchor="middle" fill="#93c5fd" fontSize="11" fontWeight="700">PELAN LANTAI TINJAUAN TAPAK</text>
      <circle cx="244" cy="112" r="72" fill="#0ea5e9" fillOpacity="0.12" stroke="#38bdf8" strokeDasharray="4 4" />
      <circle cx="244" cy="112" r="46" fill="#10b981" fillOpacity="0.18" stroke="#34d399" strokeOpacity="0.6" />
      <circle cx="244" cy="112" r="22" fill="#22c55e" fillOpacity="0.32" stroke="#86efac" />
      <text x="244" y="110" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">AP</text>
      <text x="244" y="122" textAnchor="middle" fill="#bbf7d0" fontSize="8.5">2.5-3.0m</text>
      <rect x="40" y="126" width="84" height="54" rx="6" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="1.4" />
      <text x="82" y="150" textAnchor="middle" fill="#ddd6fe" fontSize="9.8" fontWeight="700">Rak &amp; UPS</text>
      <text x="82" y="164" textAnchor="middle" fill="#94a3b8" fontSize="8.5">21 - 24 C</text>
      <rect x="352" y="132" width="96" height="48" rx="6" fill="#34131c" stroke="#fb7185" strokeWidth="1.2" strokeDasharray="3 3" />
      <text x="400" y="154" textAnchor="middle" fill="#fda4af" fontSize="9.2" fontWeight="700">Zon Lemah</text>
      <text x="400" y="167" textAnchor="middle" fill="#94a3b8" fontSize="8.2">Semak Dead Zone</text>
      {link(124, 150, 222, 118, '#67e8f9', 'Cat6', true)}
      {box(496, 22, 240, 50, '#38bdf8', '#0f2342', 'Piawaian & Kuasa', 'TIA/EIA-568 · MS IEC 60364')}
      {box(496, 86, 240, 50, '#34d399', '#0a2e22', 'Saluran WLAN', '2.4 GHz (1/6/11) & Heatmap')}
      {box(496, 150, 240, 50, '#a78bfa', '#2e1065', 'Skop & Lukisan', 'MCMC · Pelan · Laporan')}
    </>);
  }

  if (moduleCode === 'IKR3133') {
    return wrap('Rajah perimeter Firewall dua peringkat, DMZ, LAN dalaman dan NAT/PAT', <>
      {box(20, 76, 116, 66, '#fb7185', '#34131c', 'Internet', 'Untrusted')}
      {box(182, 76, 118, 66, '#fbbf24', '#2a220c', 'Firewall 1', 'Packet / NGFW', 'NAT/PAT')}
      {box(348, 22, 138, 56, '#38bdf8', '#0f2342', 'Zon DMZ', 'Web / Mel / DNS')}
      {box(348, 138, 138, 56, '#a78bfa', '#2e1065', 'IPS & Log', 'Laporan Audit')}
      {box(522, 76, 102, 66, '#fbbf24', '#2a220c', 'Firewall 2', 'Inbound Rule')}
      {box(656, 76, 86, 66, '#34d399', '#0a2e22', 'LAN', 'Trusted')}
      {link(136, 109, 182, 109, '#fb7185')}
      {link(300, 96, 348, 50, '#38bdf8', 'HTTP/S')}
      {link(300, 122, 348, 166, '#a78bfa', 'Log')}
      {link(486, 50, 522, 96, '#fbbf24')}
      {link(624, 109, 656, 109, '#34d399')}
    </>);
  }

  if (moduleCode === 'IKR3143') {
    return wrap('Rajah 5 Rukun Keselamatan dan pengukuhan berlapis People Process Technology', <>
      {box(20, 22, 132, 54, '#fb7185', '#34131c', 'Kerahsiaan', 'Penyulitan & VPN')}
      {box(166, 22, 132, 54, '#34d399', '#0a2e22', 'Integriti', 'Hash & Digital Sign')}
      {box(312, 22, 136, 54, '#fbbf24', '#2a220c', 'Ketersediaan', 'Backup & Anti-DoS')}
      {box(462, 22, 132, 54, '#38bdf8', '#0f2342', 'Pengesahan', '2FA & RBAC')}
      {box(608, 22, 132, 54, '#a78bfa', '#2e1065', 'Bukan Penafian', 'Rekod Audit')}
      <rect x="20" y="102" width="224" height="58" rx="10" fill="#0f2342" stroke="#38bdf8" strokeWidth="1.8" />
      <text x="132" y="128" textAnchor="middle" fill="#bae6fd" fontSize="12" fontWeight="700">PEOPLE (Manusia)</text>
      <text x="132" y="145" textAnchor="middle" fill="#cbd5e1" fontSize="10">Kesedaran phishing &amp; kata laluan</text>
      <rect x="268" y="102" width="224" height="58" rx="10" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="1.8" />
      <text x="380" y="128" textAnchor="middle" fill="#e9d5ff" fontSize="12" fontWeight="700">PROCESS (Proses)</text>
      <text x="380" y="145" textAnchor="middle" fill="#cbd5e1" fontSize="10">Polisi, penilaian risiko &amp; audit</text>
      <rect x="516" y="102" width="224" height="58" rx="10" fill="#0a2e22" stroke="#34d399" strokeWidth="1.8" />
      <text x="628" y="128" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="700">TECHNOLOGY (Teknologi)</text>
      <text x="628" y="145" textAnchor="middle" fill="#cbd5e1" fontSize="10">Firewall, IDS/IPS, patch &amp; tutup port</text>
      <text x="380" y="192" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontWeight="700">Pematuhan: ISO/IEC 27001 · PDPA · GDPR</text>
    </>);
  }

  if (moduleCode === 'IKR3153') {
    return wrap('Rajah aliran kerja automasi rangkaian Python, Ansible, API dan Git', <>
      {box(22, 74, 144, 66, '#a78bfa', '#2e1065', 'Git Repo', 'Versi & Rollback')}
      {box(212, 74, 152, 66, '#38bdf8', '#0f2342', 'Python / Ansible', 'Regex · YAML · Netmiko')}
      {box(412, 74, 148, 66, '#fbbf24', '#2a220c', 'SSH / API / YANG', 'NETCONF · RESTCONF')}
      {box(606, 26, 132, 48, '#34d399', '#0a2e22', 'Suis & Router', 'Skala Besar')}
      {box(606, 86, 132, 48, '#34d399', '#0a2e22', 'Firewall', 'Polisi Seragam')}
      {box(606, 146, 132, 48, '#34d399', '#0a2e22', 'Server / SDN', 'API Controller')}
      {link(166, 107, 212, 107, '#c4b5fd', 'Commit')}
      {link(364, 107, 412, 107, '#67e8f9', 'Push')}
      {link(560, 96, 606, 50, '#34d399')}
      {link(560, 107, 606, 110, '#34d399')}
      {link(560, 118, 606, 170, '#34d399')}
    </>);
  }

  return wrap('Rajah IPv4 Subnetting VLSM, Logik AND, IPv6 dan pengukuhan End Node', <>
    {box(22, 32, 162, 62, '#38bdf8', '#0f2342', 'IPv4 (32-bit)', '192.168.1.10 /24', 'Subnet')}
    {box(232, 32, 144, 62, '#fbbf24', '#2a220c', 'Logik AND', 'IP & Subnet Mask')}
    {box(424, 32, 152, 62, '#a78bfa', '#2e1065', 'Network Address', '192.168.1.0 (VLSM)')}
    {box(620, 32, 118, 62, '#34d399', '#0a2e22', 'IPv6 (128-bit)', 'Tiada Broadcast')}
    {link(184, 63, 232, 63, '#67e8f9')}
    {link(376, 63, 424, 63, '#fbbf24')}
    {link(576, 63, 620, 63, '#a78bfa', 'Migrasi', true)}
    {box(22, 130, 162, 62, '#fb7185', '#34131c', '1. Kumpul Simptom', 'Skop & Jenis IP')}
    {box(212, 130, 162, 62, '#38bdf8', '#0f2342', '2. Uji L1 hingga L7', 'Kabel · Ping · DNS')}
    {box(402, 130, 162, 62, '#34d399', '#0a2e22', '3. Hardening Node', 'Patch OS & Antivirus')}
    {box(592, 130, 146, 62, '#a78bfa', '#2e1065', '4. Sahkan & Log', 'Rekod Penyelesaian')}
    {link(184, 161, 212, 161, '#67e8f9')}
    {link(374, 161, 402, 161, '#67e8f9')}
    {link(564, 161, 592, 161, '#67e8f9')}
  </>);
}

export default function ModuleVisualBoard({ moduleCode, sectionIdx = 0, sectionTitle = '' }) {
  const reduced = useReducedMotion();
  const data = BOARD_DATA[moduleCode];
  const initialMode = sectionIdx % 3 === 1 ? 'compare' : sectionIdx % 3 === 2 ? 'steps' : 'concepts';
  const [tab, setTab] = useState(initialMode);

  if (!data) return null;

  const tabs = [
    { id: 'concepts', label: 'Ringkasan Bergambar', icon: BookOpen },
    { id: 'compare', label: 'Perbandingan', icon: Scale },
    { id: 'steps', label: 'Langkah & Rajah', icon: ClipboardCheck },
    { id: 'interactive', label: 'Cuba Interaktif', icon: Puzzle },
  ];

  const fastEase = [0.23, 1, 0.32, 1];

  return (
    <section
      className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5"
      aria-label={`Infografik visual ${moduleCode}`}
    >
      <SectionBanner
        title={sectionTitle ? `${data.title}` : data.title}
        subtitle={data.subtitle}
        icon={data.concepts[0]?.icon || BookOpen}
        tone={data.tone}
      />

      <div className="flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Pilih paparan infografik">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`relative inline-flex items-center gap-2 min-h-[42px] px-4 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-indigo-500 text-white shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-400'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`mvb-tab-${moduleCode}`}
                  transition={reduced ? { duration: 0.1 } : { type: 'spring', duration: 0.34, bounce: 0.16 }}
                  className="absolute inset-0 rounded-[11px] bg-indigo-600"
                  aria-hidden="true"
                />
              )}
              <Icon size={15} className="relative z-10" aria-hidden="true" />
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 7 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: fastEase }}
        >
          {tab === 'concepts' && <ConceptCardGrid items={data.concepts} />}
          {tab === 'compare' && <CompareCardGrid items={data.compare} />}
          {tab === 'steps' && (
            <div className="space-y-5">
              <StepFlowGrid steps={data.steps} tone={data.tone === 'red' || data.tone === 'rose' ? 'rose' : data.tone === 'amber' ? 'amber' : data.tone === 'violet' ? 'violet' : 'emerald'} />
              <div className="space-y-2">
                <p
                  className="text-xs font-semibold text-slate-500 flex items-center gap-1.5"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <Network size={14} aria-hidden="true" /> Rajah Aliran {moduleCode}
                </p>
                <ModuleDiagramSvg moduleCode={moduleCode} />
              </div>
            </div>
          )}
          {tab === 'interactive' && <InteractiveModuleLab moduleCode={moduleCode} />}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
