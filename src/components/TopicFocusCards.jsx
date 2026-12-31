import {
  AlertTriangle,
  BookOpen,
  Lightbulb,
  Wrench,
} from 'lucide-react';

// Kad Ringkasan Fokus Topik untuk semua modul Sem 1 & Sem 2 (IKR3043 hingga IKR3133)
// supaya setiap topik sentiasa mempunyai poin padat berikon, contoh amali & tip elak ralat.
const MODULE_FOCUS = {
  IKR3043: {
    core: 'Fahami peranan mudah setiap peranti: Router ialah jambatan ke internet, Suis hubungkan banyak PC dalam satu bilik, Firewall ialah pengawal pintu yang tapis bahaya.',
    lab: 'Di bengkel ADTEC: label dua-dua hujung kabel pendek (patch cord), letak UPS paling bawah dalam rak 19 inci, dan uji capaian guna ping.',
    warn: 'Jangan letak UPS berat di atas rak kerana rak boleh tumbang. Jangan lupa kemas kini perisian dalaman (firmware) AP sebelum guna.',
  },
  IKR3053: {
    core: 'AP ialah pintu masuk Wi-Fi. Jalur 2.4 GHz pergi lebih jauh dan tembus dinding (saluran 1, 6, 11); 5 GHz lebih laju tapi jarak pendek. Antena pula ada jenis semua arah (omnidirectional) dan fokus satu arah (directional).',
    lab: 'Di makmal: guna saluran 1, 6 atau 11 pada 2.4 GHz supaya AP bersebelahan tak saling bertindih, kemudian semak bacaan isyarat (dBm).',
    warn: 'Elakkan keselamatan lama (WEP) atau kata laluan asal AP. Guna WPA2/WPA3 atau EAP (802.1X + RADIUS) untuk rangkaian kampus.',
  },
  IKR3082: {
    core: 'Dokumentasi ialah "buku rekod" rangkaian. Ia simpan senarai semak pemasangan perkakasan, peta alamat IP, label port dan log perubahan (rujuk IKR3082/KP(1/4)).',
    lab: 'Format label mudah: SW1-G0/1 ke PP1-P04 supaya juruteknik terus tahu hujung kabel tanpa perlu tarik kabel satu-satu.',
    warn: 'Rajah rangkaian tanpa tarikh sandaran dan nombor siri akan membuang masa bila berlaku kerosakan atau semakan audit.',
  },
  IKR3063: {
    core: 'Suis belajar alamat unik (MAC) setiap PC supaya data dihantar terus ke destinasi. VLAN bahagi satu suis kepada beberapa kumpulan berasingan, dan STP sekat gelung kabel.',
    lab: 'Arahan asas: vlan 10, switchport mode access, switchport mode trunk dan semak hasil dengan show vlan brief.',
    warn: 'Native VLAN mesti sama di kedua-dua hujung kabel trunk. Lupa hidupkan STP boleh sebabkan trafik berulang (broadcast storm) yang melumpuhkan suis.',
  },
  IKR3073: {
    core: 'Router bekerja macam GPS rangkaian: ia pilih alamat paling tepat (longest prefix match) dan laluan paling dipercayai (nilai AD paling kecil: Connected 0, Static 1, OSPF 110, RIP 120).',
    lab: 'Semak jadual laluan guna show ip route, uji sambungan antara rangkaian dengan ping dan jejak jalan data guna traceroute.',
    warn: 'Ingat peraturan mudah AD: nombor lebih kecil lebih diutamakan. Jangan lupa taip arahan no shutdown supaya port router hidup.',
  },
  IKR3093: {
    core: 'RAID gabungkan beberapa cakera keras supaya data masih selamat jika satu cakera rosak. Hypervisor Type 1 pula membolehkan satu server fizikal jalankan banyak mesin maya (VM) serentak.',
    lab: 'Pastikan dua bekalan kuasa (dual PSU) dicucuk pada soket berbeza, tetapkan RAID sebelum pasang OS dan simpan snapshot awal.',
    warn: 'RAID bukan pengganti backup. Kalau fail tersalah padam atau kena ransomware, hanya salinan backup luar tapak boleh menyelamatkan data.',
  },
  IKR3103: {
    core: 'Empat servis asas server Linux: Web (Apache/Nginx papar laman), DNS (tukar nama laman kepada alamat IP), DHCP (beri IP automatik ikut langkah DORA) dan OpenLDAP (satu akaun untuk semua).',
    lab: 'Semak servis hidup atau mati guna systemctl status dan baca punca ralat terus dari folder /var/log/ setiap kali ubah tetapan.',
    warn: 'Guna HTTPS (port 443) berbanding HTTP (port 80) untuk halaman log masuk supaya kata laluan dikunci dan tak mudah dicuri.',
  },
  IKR3113: {
    core: 'NMS dan SNMP memantau kesihatan rangkaian (suhu, CPU, port) secara automatik 24 jam. NAS pula menyimpan fail kongsi dan backup berpusat dengan perlindungan RAID.',
    lab: 'Pastikan ejen SNMP aktif, uji amaran bila storan hampir penuh dan cuba pulihkan semula (restore) satu fail dari backup.',
    warn: 'Tukar kata laluan asal SNMP (public atau private) dan jangan tunggu cakera rosak baru cuba proses pemulihan backup.',
  },
  IKR3122: {
    core: 'Tinjauan tapak (site survey) mengukur kekuatan isyarat Wi-Fi sebelum pasang AP. Warna hijau pada peta haba (heatmap) bermakna liputan elok.',
    lab: 'Sasarkan isyarat sekitar -65 dBm di ruang kelas supaya panggilan video dan suara tak putus-putus.',
    warn: 'Dinding konkrit, lif dan cermin besar boleh sekat isyarat hingga jadi zon mati (-85 dBm). Rancang lokasi AP sebelum mula tarik kabel.',
  },
  IKR3133: {
    core: 'Firewall tapis trafik masuk dan keluar ikut peraturan dari atas ke bawah. Letak server web awam dalam zon penampan DMZ supaya orang luar tak dapat masuk terus ke LAN staf.',
    lab: 'Asingkan tiga zon dengan jelas: Internet (luar), DMZ (server awam) dan LAN (staf serta data penting).',
    warn: 'Peraturan firewall (ACL) dibaca satu-satu dari baris pertama. Jangan buka port pengurusan SSH atau RDP terus ke internet awam.',
  },
};

const TOPIC_OVERRIDES = {
  'IKR3043:devices': {
    core: 'Setiap peranti ada kerja sendiri: suis sambung banyak PC dalam LAN, router sambung ke rangkaian luar (WAN), firewall jaga pintu masuk.',
    lab: 'Perhatikan lampu LED port (hijau berkelip = data lalu), susunan kabel kuasa dan beza port RJ45 (kabel tembaga) dengan SFP (fiber).',
    warn: 'Jangan sambung kabel sesuka hati tanpa pelan alamat IP kerana dua PC boleh berebut alamat IP yang sama.',
  },
  'IKR3043:topology': {
    core: 'Topologi fizikal tunjuk tempat sebenar kabel dan rak. Topologi logikal tunjuk macam mana data bergerak mengikut alamat IP.',
    lab: 'Makmal biasa guna topologi Bintang (Star) dengan suis di tengah supaya satu kabel putus tak menjatuhkan PC lain.',
    warn: 'Elakkan sambung kabel berpusing menjadi gelung tanpa STP kerana trafik boleh berpusing tanpa henti dan buat suis hang.',
  },
  'IKR3043:types': {
    core: 'Bezakan ikut saiz kawasan: PAN (dekat badan, macam Bluetooth), LAN (satu bilik atau makmal), MAN (satu bandar/kampus) dan WAN (rentas negeri atau negara).',
    lab: 'Di ADTEC, setiap makmal ialah satu LAN, manakala kabel fiber menyambungkan semua bangunan dalam satu kampus.',
    warn: 'Kelajuan LAN dalam bilik (1 Gbps) biasanya jauh lebih laju daripada kelajuan internet ISP luar (WAN).',
  },
  'IKR3053:intro': {
    core: 'Wi-Fi guna gelombang radio supaya telefon dan laptop boleh sambung ke rangkaian kabel melalui Access Point (AP) tanpa tarik wayar.',
    lab: 'Cuba ukur kekuatan isyarat di tengah bilik dan di belakang dinding untuk kenal pasti kawasan isyarat lemah (zon mati).',
    warn: 'Ketuhar gelombang mikro, Bluetooth dan dinding konkrit tebal boleh ganggu isyarat Wi-Fi 2.4 GHz.',
  },
  'IKR3053:frequency': {
    core: '2.4 GHz macam lori perlahan yang boleh lalu dinding tebal dan pergi jauh. 5 GHz macam kereta lumba laju tapi cepat terhalang dinding.',
    lab: 'Guna 5 GHz untuk bilik kuliah atau makmal dekat AP. Guna 2.4 GHz untuk kawasan luar atau bilik bersekat banyak dinding.',
    warn: 'Jangan campur saluran bertindih seperti 2, 3 atau 4 pada 2.4 GHz. Kekal pada saluran 1, 6 dan 11 sahaja.',
  },
  'IKR3053:antenna': {
    core: 'Antena memang ada dalam Kertas Penerangan rasmi JTM (IKR3053 KP 1/5, 2/5 & 4/5). Omnidirectional sebar isyarat 360 darjah macam lampu mentol; directional fokus satu arah macam lampu suluh.',
    lab: 'Pasang antena menegak supaya isyarat merebak mendatar untuk satu tingkat. Jika condong/mendatar, isyarat naik turun antara tingkat.',
    warn: 'Pilih antena salah boleh bazirkan isyarat ke kawasan luar bangunan dan meninggalkan zon mati di ruang belajar.',
  },
  'IKR3082:intro': {
    core: 'Dokumentasi rangkaian simpan peta IP, nombor port, konfigurasi dan senarai aset supaya juruteknik tak perlu meneka bila rangkaian rosak.',
    lab: 'Biasakan catat setiap kali tukar VLAN, alamat IP atau kemas kini firmware dalam satu buku log perubahan selepas amali.',
    warn: 'Rangkaian tanpa rekod memaksa semua orang cabut kabel satu-satu masa kecemasan.',
  },
  'IKR3082:hardware': {
    core: 'Senarai semak pemasangan perkakasan (IKR3082/KP(1/4)) pastikan semua peranti (switch, router, firewall, AP, modem, NIC) lengkap, tak rosak dan serasi sebelum dipasang.',
    lab: 'Bandingkan barang yang diterima dengan senarai penghantaran rasmi, periksa port tak kemek dan catat nombor siri serta tarikh waranti.',
    warn: 'Lupa catat nombor siri dan tarikh waranti boleh menyebabkan organisasi terpaksa beli barang baru walaupun masih dalam waranti.',
  },
  'IKR3082:diagram': {
    core: 'Rajah rangkaian guna simbol piawai supaya semua juruteknik faham sambungan fizikal, logikal, topologi dan awan (cloud) dengan sekali pandang.',
    lab: 'Sentiasa letak legenda simbol, label port dan tarikh terakhir rajah dikemas kini pada bahagian penjuru pelan.',
    warn: 'Rajah lama yang tak dikemas kini selepas tambah suis baru akan mengelirukan pasukan penyelenggaraan.',
  },
  'IKR3063:vlan': {
    core: 'VLAN ibarat membahagikan satu dewan besar kepada beberapa bilik guna dinding halimunan. PC dalam bilik sama boleh bersembang, tapi bilik lain tak dengar.',
    lab: 'Contoh mudah: VLAN 10 untuk Kewangan dan VLAN 20 untuk Pelajar supaya trafik sensitif kekal terasing.',
    warn: 'Tanpa router atau suis Lapisan 3, dua VLAN berbeza tak boleh berkomunikasi antara satu sama lain.',
  },
  'IKR3073:static': {
    core: 'Static routing bermaksud pentadbir tulis sendiri jalan ke rangkaian destinasi. Sesuai untuk rangkaian kecil yang jarang berubah.',
    lab: 'Guna arahan ip route [rangkaian destinasi] [mask] [next-hop] dan sahkan baris kod S muncul dalam show ip route.',
    warn: 'Kalau satu kabel terputus, laluan statik tak pandai tukar sendiri kecuali anda sudah sediakan laluan sandaran.',
  },
};

export default function TopicFocusCards({ moduleCode, topicTitle = '', sectionId = '' }) {
  const mod = MODULE_FOCUS[moduleCode];
  if (!mod) return null;

  const specific = TOPIC_OVERRIDES[`${moduleCode}:${sectionId}`];
  const core = specific?.core || mod.core;
  const lab = specific?.lab || mod.lab;
  const warn = specific?.warn || mod.warn;

  const cards = [
    {
      label: 'Konsep Teras',
      icon: Lightbulb,
      text: core,
      iconBg: 'rgba(56, 189, 248, 0.14)',
      iconColor: '#38bdf8',
      titleColor: '#f1f5f9',
    },
    {
      label: 'Amalan Bengkel',
      icon: Wrench,
      text: lab,
      iconBg: 'rgba(52, 211, 153, 0.14)',
      iconColor: '#34d399',
      titleColor: '#f1f5f9',
    },
    {
      label: 'Tip Elak Ralat',
      icon: AlertTriangle,
      text: warn,
      iconBg: 'rgba(251, 191, 36, 0.14)',
      iconColor: '#fbbf24',
      titleColor: '#f1f5f9',
    },
  ];

  return (
    <section
      className="esl-lab-root rounded-2xl border p-4 sm:p-5 space-y-3.5"
      style={{
        backgroundColor: '#0b1327',
        borderColor: 'rgba(148, 163, 184, 0.22)',
        color: '#e2e8f0',
      }}
      aria-label={`Ringkasan fokus topik ${topicTitle || moduleCode}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3
          className="font-bold text-sm sm:text-[15px] tracking-[-0.01em] flex items-center gap-2"
          style={{ color: '#f8fafc', fontFamily: 'var(--font-display)' }}
        >
          <BookOpen size={16} style={{ color: '#7dd3fc' }} aria-hidden="true" />
          <span>Intipati Pantas · {topicTitle || moduleCode}</span>
        </h3>
        <span
          className="text-[11px] font-medium px-2 py-0.5 rounded-md border"
          style={{
            color: '#94a3b8',
            borderColor: 'rgba(148, 163, 184, 0.2)',
            fontFamily: 'var(--font-mono)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {moduleCode}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {cards.map(({ label, icon: Icon, text, iconBg, iconColor, titleColor }) => (
          <article
            key={label}
            className="rounded-xl border p-3.5 flex flex-col gap-2"
            style={{
              backgroundColor: '#0f172a',
              borderColor: 'rgba(148, 163, 184, 0.18)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: iconBg, color: iconColor }}
                aria-hidden="true"
              >
                <Icon size={16} />
              </span>
              <h4
                className="font-semibold text-[13.5px] leading-snug"
                style={{ color: titleColor, fontFamily: 'var(--font-display)' }}
              >
                {label}
              </h4>
            </div>
            <p className="text-[13.5px] sm:text-sm leading-[1.68]" style={{ color: '#dbe6f4' }}>
              {text}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
