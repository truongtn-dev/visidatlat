type EyeCondition = {
  id: string;
  group: string;
  displayName: string;
  aliases?: string[];
  visualClues: string[];
  differential?: string[];
  redFlags?: string[];
  imageLimitations?: string[];
};

const EYE_SCREENING_KNOWLEDGE: EyeCondition[] = [
  {
    id: "acute-conjunctivitis",
    group: "KET_MAC",
    displayName: "Viem ket mac cap",
    aliases: ["do mat", "dau mat do", "viem ket mac virus/vi khuan/di ung"],
    visualClues: [
      "cuong tu ket mac, co the bat dau mot mat roi lan hai mat",
      "tiet to nhay/mu, mi phu ne",
      "co the co gia mac, viem giac mac cham",
    ],
    differential: [
      "viem ket mac do vi khuan",
      "viem ket mac do virus",
      "viem ket mac di ung cap",
    ],
    redFlags: [
      "dau nhuc tang nhanh, nhin mo nhieu, so anh sang nhieu",
      "tiet mu day va giac mac mo/loet nghi ngo",
    ],
    imageLimitations: ["khong phan biet chac chan tac nhan vi sinh chi bang anh tinh"],
  },
  {
    id: "allergic-conjunctivitis",
    group: "KET_MAC",
    displayName: "Viem ket mac di ung",
    aliases: ["di ung mat", "ngua mat"],
    visualClues: [
      "mi sung ne, ket mac phu ne mong nuoc",
      "tiet to nhay, ngua la trieu chung goi y manh",
    ],
    differential: ["viem ket mac nhiem trung", "viem ket giac mac mua xuan"],
  },
  {
    id: "vernal-keratoconjunctivitis",
    group: "KET_GIAC_MAC",
    displayName: "Viem ket giac mac mua xuan",
    aliases: ["VKC", "viem mua xuan"],
    visualClues: [
      "nhu viem da giac o ket mac sun mi tren",
      "hat trantas vung ria, co the loet giac mac tro",
    ],
    differential: ["viem ket mac di ung theo mua", "viem ket mac nhu gai khong lo"],
    redFlags: ["giam thi luc, loet giac mac, dau/chay nuoc mat keo dai"],
  },
  {
    id: "bacterial-keratitis",
    group: "GIAC_MAC",
    displayName: "Viem loet giac mac do vi khuan",
    aliases: ["loet giac mac vi khuan"],
    visualClues: [
      "o loet bo nham nho, ranh gioi khong ro",
      "day o loet hoai tu ban, xung quanh tham lau",
      "cuong tu ria ro",
    ],
    differential: [
      "loet giac mac do nam",
      "viem giac mac do herpes",
      "loet giac mac do acanthamoeba",
    ],
    redFlags: ["dau nhuc du doi, so anh sang, nhin mo nhanh, nghi de doa thung"],
  },
  {
    id: "fungal-keratitis",
    group: "GIAC_MAC",
    displayName: "Viem loet giac mac do nam",
    aliases: ["loet giac mac nam"],
    visualClues: [
      "o loet ranh gioi ro, bo gon",
      "day loet hoai tu day dang vay, kho rap, kho boc",
      "co the co mu tien phong",
    ],
    differential: ["loet vi khuan", "loet herpes", "loet acanthamoeba"],
    redFlags: ["nghi loet sau, de doa thung, dau va giam thi luc tien trien"],
  },
  {
    id: "herpetic-keratitis",
    group: "GIAC_MAC",
    displayName: "Viem giac mac do herpes",
    aliases: ["herpes mat", "loet canh cay"],
    visualClues: [
      "hinh loet canh cay hoac dia do",
      "co the giam cam giac giac mac",
      "co the kem viem mang bo dao truoc",
    ],
    differential: ["loet vi khuan", "loet nam", "loet acanthamoeba"],
    redFlags: ["tai phat nhieu lan, giam thi luc ro, dau/sang choi keo dai"],
  },
  {
    id: "acanthamoeba-keratitis",
    group: "GIAC_MAC",
    displayName: "Viem loet giac mac do acanthamoeba",
    aliases: ["loet amip"],
    visualClues: [
      "o loet tron/bao duc",
      "tham lau vong (ap xe vong) quanh ton thuong",
      "dau nhuc nhieu co the khong tuong xung ton thuong",
    ],
    differential: ["loet herpes", "loet nam", "loet vi khuan"],
    redFlags: ["dau nhuc rat manh, nguy co lan sau va viem noi nhan"],
  },
  {
    id: "orbital-cellulitis",
    group: "HOC_MAT",
    displayName: "Viem to chuc hoc mat",
    aliases: ["orbital cellulitis"],
    visualClues: [
      "mi phu, xung huyet/phu ket mac",
      "loi mat, han che van nhan",
      "co the sup mi, co the giam thi luc",
    ],
    differential: ["basedow", "khoi u hoc mat", "viem truoc vach hoc mat"],
    redFlags: [
      "sot, dau quanh mat, dau khi liet mat",
      "nguy co bien chung noi so: viem mang nao, tac xoang hang",
    ],
  },
  {
    id: "dacryocystitis",
    group: "LE_DAO",
    displayName: "Viem tui le",
    aliases: ["tac ong le mui", "viem tui le cap/man"],
    visualClues: [
      "sung nong do vung goc trong mat",
      "an co the trao nhay mu",
      "chay nuoc mat keo dai",
    ],
    differential: ["u tui le", "viem ket mac man", "ap xe vung tui le"],
    redFlags: ["dau tang, sot, nghi ap xe tui le hoac lan vao hoc mat"],
  },
  {
    id: "chemical-burn",
    group: "CAP_CUU",
    displayName: "Bong mat do hoa chat",
    aliases: ["bong kiem", "bong acid"],
    visualClues: [
      "mi/ket mac/phia truoc nhan cau ton thuong boi nhieu muc do",
      "giac mac mo duc, co the trang su neu nang",
    ],
    redFlags: [
      "cap cuu ngay lap tuc, can rua mat khan cap",
      "dau rat du doi, giam thi luc dot ngot",
    ],
  },
  {
    id: "angle-closure-glaucoma",
    group: "GLOCOM",
    displayName: "Glocom goc dong nguyen phat (con cap)",
    aliases: ["cuom nuoc", "tang nhan ap cap"],
    visualClues: [
      "mat do, giac mac mo/phu, dong tu gian meo",
      "co the thay mien phong nong tren anh rat ro",
    ],
    differential: ["viem mang bo dao tang nhan ap", "do mat cap do nguyen nhan khac"],
    redFlags: [
      "dau nhuc mat du doi, nhin quang xanh do, buon non/non",
      "nguy co mu khong hoi phuc neu cham tre",
    ],
    imageLimitations: [
      "khong xac dinh duoc chan doan glocom chi tu anh selfie, can do nhan ap va soi goc",
    ],
  },
  {
    id: "open-angle-glaucoma",
    group: "GLOCOM",
    displayName: "Glocom goc mo nguyen phat",
    aliases: ["glocom man tinh"],
    visualClues: [
      "thuong khong co dau hieu ngoai mat ro o giai doan som",
      "co the mat nhin ngoai bien am tham",
    ],
    differential: ["benh than kinh thi khac", "viem thi than kinh"],
    imageLimitations: [
      "anh selfie thuong khong du de phat hien glocom goc mo giai doan som",
    ],
  },
  {
    id: "post-traumatic-ocular-bleeding",
    group: "CHAN_THUONG",
    displayName: "Xuat huyet noi nhan sau chan thuong",
    aliases: ["xuat huyet tien phong", "xuat huyet dich kinh"],
    visualClues: [
      "mat do va nhin mo sau chan thuong",
      "co the co ngans mau tien phong",
    ],
    redFlags: ["can kham cap cuu neu giam thi luc, dau nhuc, nghi vo nhan cau"],
  },
  {
    id: "anterior-uveitis",
    group: "MANG_BO_DAO",
    displayName: "Viem mang bo dao truoc cap",
    aliases: ["uveitis truoc"],
    visualClues: [
      "cuong tu ria, dong tu co nho, co the co dính",
      "nhin mo, dau, so anh sang",
    ],
    differential: ["glocom goc dong", "viem ket mac cap", "viem loet giac mac"],
  },
  {
    id: "optic-neuritis",
    group: "THAN_KINH_THI",
    displayName: "Viem thi than kinh",
    aliases: ["optic neuritis"],
    visualClues: [
      "giam thi luc nhanh, co the dau khi van nhan",
      "co the day mat gan nhu binh thuong o viem hau nhan cau",
    ],
    imageLimitations: ["anh mat ngoai thuong khong du xac dinh viem thi than kinh"],
  },
  {
    id: "amblyopia",
    group: "THI_LUC_CHUC_NANG",
    displayName: "Nhuoc thi",
    aliases: ["mat luoi"],
    visualClues: ["co the kem lac/sup mi, nhung anh selfie khong du danh gia thi luc chuan"],
    imageLimitations: ["can do thi luc chuan hoa de chan doan"],
  },
  {
    id: "strabismus-oculomotor-palsy",
    group: "VAN_NHAN",
    displayName: "Lech truc nhan cau, lac liet/liet van nhan",
    aliases: ["mat lac", "liet day III IV VI"],
    visualClues: [
      "lech truc nhin, bat doi xung vi tri hai mat",
      "co the kem sup mi, bat thuong dong tu",
    ],
    differential: ["lac co nang", "nhuoc co", "ton thuong than kinh trung uong"],
  },
  {
    id: "cataract",
    group: "THUY_TINH_THE",
    displayName: "Duc thuy tinh the (cuom kho/cuom da)",
    aliases: ["cuom kho", "cuom da", "duc TTT"],
    visualClues: [
      "duc nam TRONG long dong tu (den mat co the sang/xam/trang duc), khac voi duc giac mac ton thuong be mat truoc",
      "giam thi luc tien trien cham, co the kem chong choi",
    ],
    differential: ["duc giac mac / seo", "tien phong co dich", "dich kinh duc"],
    imageLimitations: ["anh selfie co the bo sot duc TTT som; kho phan biet chac voi duc mo giac mac neu anh mo"],
  },
  {
    id: "keratoconus",
    group: "GIAC_MAC",
    displayName: "Giac mac hinh non (keratoconus)",
    aliases: ["cong giac mac", "mun giac mac"],
    visualClues: [
      "tang cong giac mac, co the thay nhan manh/ nhon duoi anh nghieng hoac flash",
      "co the giao diem do mun, bong mo vong xung quanh dong tu",
    ],
    differential: ["duc giac mac trung tam", "thuy tinh the loi", "can thi cao bam sinh chi tu anh"],
    imageLimitations: ["giai doan som tren anh thang rat kho thay; can sinh hien giac mac / do day"],
  },
  {
    id: "corneal-edema",
    group: "GIAC_MAC",
    displayName: "Phu giac mac",
    aliases: ["giac mac mo sua", "mat kinh suong"],
    visualClues: [
      "be mat giac mac mo dong deu hoac cuc bo, mat su ngan, dong tu mo",
      "thuong kem dau nhuc / man nhin sau phau thuat hoac tac mach giac mac",
    ],
    differential: ["phu bieu bi giac mac", "duc giac mac xop", "vien da day mang Descemet"],
    redFlags: ["giam thi luc dot ngot, dau nhieu: can kham cap cuu"],
  },
  {
    id: "corneal-leukoma-scar",
    group: "GIAC_MAC",
    displayName: "So / duc seo giac mac (leukoma)",
    aliases: ["vet trang tren giac mac", "seo giac mac"],
    visualClues: [
      "van trang/trang duc dinh tren giac mac, ranh gioi co the ro hon duc thuy tinh the",
      "thuong sau loet/viem giac mac, chan thuong",
    ],
    differential: ["duc TTT trung tam", "cuc voi vang", "bong mau tien phong"],
  },
  {
    id: "arcus-senilis",
    group: "GIAC_MAC",
    displayName: "Vanh mo trang quanh giac mac (arcus senilis)",
    aliases: ["cung mac gia"],
    visualClues: [
      "vong/cung mo trang ngoai vi o nhuan mac, thuong doi xung",
      "long trong giac mac con trong",
    ],
    differential: ["lipid mau gia tre (arcus juvenilis) co gan nguy co tim mach", "band keratopathy"],
    imageLimitations: ["tren anh chat thap de nham voi duc dong tu"],
  },
  {
    id: "band-keratopathy",
    group: "GIAC_MAC",
    displayName: "Cuc voi vang giac mac (band keratopathy)",
    aliases: ["bam canxi giac mac"],
    visualClues: [
      "dai mo vang-trang nam ngang vung giao ket-giac mac goc ho",
      "thuong sau viem man, tang canxi mau, dung thuoc lau",
    ],
    differential: ["Salzmann nodular degeneration", "xep bieu mo giac mac"],
  },
  {
    id: "subconjunctival-hemorrhage",
    group: "KET_MAC",
    displayName: "Xuat huyet duoi ket mac",
    aliases: ["do tia mau trong mat", "ket mac do vung"],
    visualClues: [
      "vung do tuoi dong nhat duoi lam trong, ranh gioi ro",
      "thuong khong dau, thay sau ho/ho man tac mach",
    ],
    differential: ["viem ket mac xuat huyet", "chan thuong hoc mat"],
    redFlags: ["giam thi luc, dau nhieu, nghi ro vo mach / dong mau sau"],
  },
  {
    id: "scleritis-episcleritis",
    group: "CUNG_MAC",
    displayName: "Viem cung mac / viem ket mac sau (episcleritis)",
    aliases: ["do tham sam mat"],
    visualClues: [
      "do sam hoac tim tim xung quanh giac mac, co the kem dau am i",
      "episcleritis thuong nong hon vung do han che",
    ],
    differential: ["viem ket mac cap", "viem mo te bao hoc mat", "basedow"],
    redFlags: ["dau sau mat manh, giam thi luc: nghi viem cung mac"],
    imageLimitations: ["kho phan biet chac voi viem ket mac tren anh selfie"],
  },
  {
    id: "exposure-keratopathy",
    group: "GIAC_MAC",
    displayName: "Ton thuong giac mac do ho mi / lo lo",
    aliases: ["kho mat khi ngu", "khong nham kin sau me"],
    visualClues: [
      "mi khe ho rong, ket giac mac vung duoi nhu kho",
      "do giac mac khu vuc lo lo, co the dim loet nhe",
    ],
    differential: ["khomat tieu the", "loet viem tu phat"],
    redFlags: ["loet giac mac, nhiem: can bao ve giac mac va kham som"],
  },
  {
    id: "contact-lens-related",
    group: "GIAC_MAC",
    displayName: "Ton thuong lien quan kinh ap trong",
    aliases: ["CLARE", "vien giac mac do kinh"],
    visualClues: [
      "do mat, giao diem do khu tru, phu nhe ket-giac mac khi de kinh lau hoac khong ve sinh",
      "co the giong viem ket mac nhung can nghi ban than kinh/niem mat",
    ],
    differential: ["viem ket mac", "loet vi khuan"],
    redFlags: ["dau nhieu, mo nhanh: ngung kinh va kham ngay"],
  },
  {
    id: "pterygium-advanced",
    group: "KET_MAC",
    displayName: "Mong thi tien trien (gan lang giac mac)",
    aliases: ["thit mong mat vao den"],
    visualClues: [
      "mo thit keo dai tu khu xuong giac mac, co the ghi dau hieu lan len trong suot",
      "co the kem xuat huyet nhe, kem kich thich",
    ],
    differential: ["pinguecula", "cac u ket mac"],
    redFlags: ["gan truc, giam thi luc: nghi phau thuat can thiep"],
  },
  {
    id: "stye-chalazion-blepharitis",
    group: "MI_MAT",
    displayName: "Leo/chap (son), viem bo mi",
    aliases: ["son mat", "viem tuyen bo mi", "MGD"],
    visualClues: [
      "not khu tru bo mi, sung do dau khu tru",
      "bo mi do, vay bo mi, tiet dau bo mi",
    ],
    differential: ["ap xe mi", "viem mo te bao quanh mat", "u mi"],
  },
];

export function buildEyeScreeningKnowledgeBlock(): string {
  const lines: string[] = [];

  lines.push("KHO TRI THUC NHAN KHOA (tong hop tu huong dan BYT 40/QD-BYT va bo sung benh pho bien):");
  for (const item of EYE_SCREENING_KNOWLEDGE) {
    const aliases = item.aliases?.length ? ` | ten goi khac: ${item.aliases.join(", ")}` : "";
    const differential = item.differential?.length
      ? item.differential.join("; ")
      : "can ket hop kham truc tiep de chan doan phan biet chinh xac";
    lines.push(`- ${item.displayName} [${item.group}]${aliases}`);
    lines.push(`  - Dau hieu goi y tren anh: ${item.visualClues.join("; ")}.`);
    lines.push(`  - Chan doan phan biet uu tien: ${differential}.`);
    if (item.redFlags?.length) {
      lines.push(`  - Co do canh bao: ${item.redFlags.join("; ")}.`);
    }
    if (item.imageLimitations?.length) {
      lines.push(`  - Gioi han tu anh tinh: ${item.imageLimitations.join("; ")}.`);
    }
  }

  lines.push(
    "- Nguyen tac an toan: khong dua chan doan xac dinh tu mot anh selfie; neu co dau hieu cap cuu thi khuyen di kham cap cuu ngay.",
  );
  lines.push(
    "- Neu anh chua thay bat thuong noi bat, van phai neu it nhat 3 nhom benh can loai tru tiep theo va giai thich ly do.",
  );

  return lines.join("\n");
}
