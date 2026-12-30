// Verified Google Drive IDs of official JTM Kertas Penerangan PDFs
// sourced from https://sites.google.com/jtm.gov.my/tkrportal/silibus-kurikulum/silibus-coptpa/silibus-sikr03/modul-teras

export const JTM_PDF_BY_CODE = {
  // Semester 1
  IKR3013: { code: 'IKR3013', semester: 1, title: 'Computer Hardware and Software', file: '1. IKR3013 COMPUTER HARDWARE AND SOFTWARE.pdf', driveId: '1g_5hA9eGIgbYoehPCI7uEVkUNSTo6izJ' },
  IKR3023: { code: 'IKR3023', semester: 1, title: 'Network Structured Cabling', file: '2. IKR3023 NETWORK STRUCTURED CABLING.pdf', driveId: '1aOUkFl-CKM8waBZZQbuTOhho4dOqK68O' },
  IKR3033: { code: 'IKR3033', semester: 1, title: 'Fiber Cabling', file: '3. IKR3033 FIBER CABLING.pdf', driveId: '1jAD8AjuzFc9uHVu2vDjz-bRj8Rt3f5_-' },
  IKR3043: { code: 'IKR3043', semester: 1, title: 'Computer Network Fundamental', file: '4. IKR3043 COMPUTER NETWORK FUNDAMENTAL.pdf', driveId: '1ugq_LtgeYR9zW8gh7NeWyPZlPaQL4zHp' },
  IKR3053: { code: 'IKR3053', semester: 1, title: 'Wireless Technology', file: '5. IKR3053 WIRELESS TECHNOLOGY.pdf', driveId: '1lulmWyg246yjBHudOwSND7HATG3_Yu5e' },
  IKR3082: { code: 'IKR3082', semester: 1, title: 'Network Documentation', file: '8. IKR3082 NETWORK DOCUMENTATION.pdf', driveId: '1MNz6f997HsCra-_pVoSSxH3MJcJ6Zf14' },

  // Semester 2
  IKR3063: { code: 'IKR3063', semester: 2, title: 'Ethernet Switching Essentials', file: '6. IKR3063 ETHERNET SWITCHING ESSENTIALS.pdf', driveId: '1Qq7mJb4-BCr2AP31NF9c_keVP3k0wXpx' },
  IKR3073: { code: 'IKR3073', semester: 2, title: 'Basic Routing Configuration', file: '7. IKR3073 BASIC ROUTING CONFIGURATION.pdf', driveId: '1B4AmECsyEhVopZ2s0GJjHxNQztq96Qns' },
  IKR3093: { code: 'IKR3093', semester: 2, title: 'Server Essentials', file: '9. IKR3093 SERVER ESSENTIALS.pdf', driveId: '1wW6oKpjJv1vi5gubQrz2uUU4mRgPNITJ' },
  IKR3103: { code: 'IKR3103', semester: 2, title: 'Network Operating System', file: '10. IKR3103 NETWORK OPERATING SYSTEM.pdf', driveId: '10dGa3HnMFLGtch0n5K1I3vKCXT9Gs9Hm' },
  IKR3113: { code: 'IKR3113', semester: 2, title: 'Network Monitoring Services', file: '11. IKR3113 NETWORK MONITORING SERVICES.pdf', driveId: '1PC3zM9y9cQxRzy_X8pg-ILjCVJcvg36A' },
  IKR3133: { code: 'IKR3133', semester: 2, title: 'Network Security Essentials', file: '13. IKR3133 NETWORK SECURITY ESSENTIALS.pdf', driveId: '19Tb-IQYshWeWFpzLIrjKFIvrnF6UBQsr' },
  IKR3122: { code: 'IKR3122', semester: 2, title: 'Project Management', file: '12. IKR3122 PROJECT MANAGEMENT.pdf', driveId: '1qaorFWKshrvzwCp4LC6ShUUxXf0GHFmR' },

  // Semester 3
  IKR3143: { code: 'IKR3143', semester: 3, title: 'Network Security Hardening', file: '14. IKR3143 NETWORK SECURITY HARDENING.pdf', driveId: '1s94nuFhPPmfrSZQWe-_LL0AnGkRhU4gE' },
  IKR3153: { code: 'IKR3153', semester: 3, title: 'Network Automation Services', file: '15. IKR3153 NETWORK AUTOMATION SERVICES.pdf', driveId: '181eKPEUrGSmQL50G_m95tdmVaplFo0d6' },
  IKR3163: { code: 'IKR3163', semester: 3, title: 'Network Maintenance', file: '16. IKR3163 NETWORK MAINTENANCE.pdf', driveId: '1Bc3Ta33Ej3QaUgyfgnENw1xsdpuSabem' },
};

export const JTM_PORTAL_URL = 'https://sites.google.com/jtm.gov.my/tkrportal/silibus-kurikulum/silibus-coptpa/silibus-sikr03/modul-teras';

export function getJtmPdf(code) {
  const entry = JTM_PDF_BY_CODE[String(code || '').toUpperCase()];
  if (!entry) return null;
  return {
    ...entry,
    viewUrl: `https://drive.google.com/file/d/${entry.driveId}/view`,
    previewUrl: `https://drive.google.com/file/d/${entry.driveId}/preview`,
    downloadUrl: `https://drive.google.com/uc?export=download&id=${entry.driveId}`,
    portalUrl: JTM_PORTAL_URL,
  };
}
