/**
 * Nội dung site VISI / OrcaX — Tiếng Việt
 */

export type SiteHospital = {
  id: string;
  name: string;
  address: string;
  phone: string;
  email?: string;
  website?: string;
  /** Thành phố / tỉnh cho schema.org */
  addressLocality: string;
  addressRegion?: string;
};

export const SITE = {
  name: "OrcaX",
  description:
    "Dự án số hóa trải nghiệm nhãn khoa do sinh viên ĐH FPT Cần Thơ thực hiện. Chúng tôi xây dựng nền tảng khám phá không gian các bệnh viện mắt thuộc Tập đoàn Y khoa VISI qua tour 360° kết hợp Audio Guide — giúp xóa bỏ tâm lý lo lắng của bệnh nhân và nâng tầm nhận diện thương hiệu y tế.",
  url: "https://visi.orcax.vn",
  ogImage: "/images/banner-bg.jpg",
  email: "orcaxvn@gmail.com",
  phone: "0973 898 830",
  address: "600, Nguyễn Văn Cừ (nối dài), P. An Bình, TP. Cần Thơ",
  /** Hệ thống Tập đoàn Y khoa VISI — cập nhật theo https://www.visimedicalgroup.com/system/he-thong-benh-vien */
  hospitals: [
    {
      id: "visi-thu-duc",
      name: "Bệnh viện Mắt VISI (Thủ Đức - TP. Hồ Chí Minh)",
      address:
        "Số 139 Hoàng Diệu 2, Phường Linh Xuân, TP. Hồ Chí Minh",
      phone: "0903 017 987",
      email: "contact@visicare.com.vn",
      website: "https://www.visimedicalgroup.com/",
      addressLocality: "Thủ Đức",
      addressRegion: "TP. Hồ Chí Minh",
    },
    {
      id: "sai-gon-da-lat",
      name: "Bệnh viện Mắt VISI Đà Lạt",
      address:
        "64 Đường Bùi Thị Xuân, Phường Xuân Hương - Đà Lạt, Tỉnh Lâm Đồng, Việt Nam",
      phone: "0856 149 149",
      website: "https://www.matsaigondalat.com/",
      addressLocality: "Đà Lạt",
      addressRegion: "Lâm Đồng",
    },
    {
      id: "song-tien-ben-tre",
      name: "Bệnh viện Mắt Sông Tiền - Bến Tre",
      address:
        "Lô B, Trung tâm TMDV Hưng Phú, Khu Đô Thị Hưng Phú, Đường Nguyễn Thị Định, Khu Phố 2, Phường Phú Tân, tỉnh Vĩnh Long",
      phone: "0832 171 171",
      website: "https://www.matsongtienbentre.com/",
      addressLocality: "Phú Tân",
      addressRegion: "Vĩnh Long",
    },
    {
      id: "visi-soc-trang",
      name: "Bệnh viện Mắt VISI Sóc Trăng",
      address:
        "Số 335 Phú Lợi, Khóm 3, Phường Phú Lợi, TP. Cần Thơ",
      phone: "0946 499 944",
      email: "bvmatvisisoctrang@visicare.com.vn",
      website: "https://www.matvisisoctrang.com/",
      addressLocality: "Cần Thơ",
      addressRegion: "Cần Thơ",
    },
    {
      id: "hoa-lu",
      name: "Bệnh viện Mắt Hoa Lư",
      address: "153 - 161 Lê Đại Hành, phường Hoa Lư, tỉnh Ninh Bình",
      phone: "0878 135 135",
      website: "https://www.mathoalu.com/",
      addressLocality: "Ninh Bình",
      addressRegion: "Ninh Bình",
    },
  ] satisfies readonly SiteHospital[],
  social: {
    facebook: "https://www.facebook.com/orcaxvn",
    twitter: "https://x.com/orcaxvn",
    instagram: "https://www.instagram.com/orcaxvn",
    youtube: "https://www.youtube.com/@orcaxvn",
    tiktok: "https://www.tiktok.com/@orcaxvn",
    threads: "https://www.threads.net/@orcaxvn",
  },
  nav: {
    home: "Trang chủ",
    about: "Giới thiệu",
    aiScreening: "AI tầm soát",
    experience: "Trải nghiệm",
    minigame: "Minigame",
    journey: "Hành trình",
    blog: "Tin tức",
    contact: "Đặt lịch",
    generalContact: "Liên hệ",
    experienceNow: "Trải nghiệm ngay!",
    experienceNowNav: "Trải nghiệm",
    contactNow: "Đặt lịch khám",
  },
  home: {
    bannerTitle: "Trải Nghiệm Bệnh Viện Mắt VISI Đà Lạt Qua Không Gian 360°",
    bannerTitleTop: "Trải Nghiệm Bệnh Viện",
    bannerTitleMark: "Qua Không Gian 360°",
    bannerSub:
      "Dự án hợp tác giữa sinh viên ĐH FPT Cần Thơ và Tập đoàn Y khoa VISI. Chúng tôi xóa bỏ tâm lý lo sợ khi đi khám bệnh bằng mô hình trải nghiệm thực tế ảo 360° kết hợp Audio Guide chuyên nghiệp.",
    getStarted: "Khám phá ngay",
    ticker:
      "Công nghệ tiên tiến * Trải nghiệm không gian 360° * Trách nhiệm y đức",
    aboutSubtitle: "Về dự án",
    aboutTitle: "Dự án sinh viên ĐH FPT Cần Thơ đồng hành cùng Tập đoàn Y khoa VISI",
    aboutDesc:
      "Dự án được thực hiện bởi nhóm sinh viên Đại học FPT Cần Thơ kết hợp cùng Tập đoàn Y khoa VISI, nhằm lan tỏa sự thân thiện về ngành nhãn khoa đến với cộng đồng thông qua không gian 360° và Audio Guide.",
    moreAboutUs: "Tìm hiểu dự án",
    clientsSatisfied: "Bệnh nhân tin tưởng",
    projectsCountries: "Cơ sở bệnh viện toàn quốc",
    ourServices: "Không gian trải nghiệm 360 độ",
    creativityMeets: "Hiện Thực Hóa Cơ Sở Y Tế.",
    ourProjects: "Trang bị sức khoẻ thị lực",
    ourLatestProjects: "Minigame Tương Tác Cùng Bạn.",
    viewAllProjects: "Thử Thách Ngay",
    testimonials: "Cảm nhận người bệnh",
    testimonialsTitle:
      "Nụ cười an tâm và đôi mắt sáng khoẻ của bạn là món quà vô giá của đội ngũ VISI.",
    clientSatisfaction: "Tỷ lệ hồi phục thị lực",
    globalBrands: "Ca phẫu thuật thành công",
    avgGrowth: "Chuẩn y khoa ứng dụng",
    newsArticles: "Tin tức & Cẩm nang",
    freshPerspectives: "Cập nhật kiến thức bảo vệ nhãn quang",
    viewAllArticles: "Xem tất cả bài viết",
    faq: "Hỏi đáp",
    faqTitle: "Những thông tin bạn cần giải đáp.",
  },
  footer: {
    cta: "Bạn Cần Tư Vấn Nhãn Khoa?",
    mainPages: "Dịch Vụ & Dự Án",
    utilityPages: "Tiện ích Người Bệnh",
    passwordProtected: "Hồ sơ y tế điện tử",
    allLicenses: "Chứng nhận cấp phép",
    changelog: "Tuyển dụng y bác sĩ",
    styleGuide: "Bảo hiểm & Viện phí",
    location: "Sở chỉ huy",
    contact: "Đường dây nóng",
    newsletterPlaceholder: "Đăng ký nhận cẩm nang mắt khoẻ...",
    successNewsletter:
      "Tuyệt vời! Bạn đã có tên trong danh sách nhận thông tin sức khỏe của VISI. 😊",
    errorNewsletter: "Lỗi kết nối máy chủ y khoa. Vui lòng thử lại sau.",
    copyright: "© 2026 Bản quyền - OrcaX",
    copyrightLinks: {
      license: "Sử dụng dữ liệu",
      designedBy: "Thực hiện bởi Group OrcaX (FPTU)",
      poweredBy: "© 2026 Bản quyền thuộc về Orcax",
    },
  },
  contact: {
    title: "Đăng ký thông tin để được hỗ trợ đặt lịch khám",
    subtitle: "Kết nối y tế",
    formTitle: "Thông tin bệnh nhân",
    tellUsAbout: "Tình trạng mắt hiện tại của bạn là gì? *",
    development: "Tư vấn phẫu thuật khúc xạ",
    uiUxDesign: "Khám bệnh lý về Mắt",
    branding: "Khám mắt định kỳ",
    marketing: "Tư vấn chọn kính",
    yourName: "Họ và tên *",
    phone: "Số điện thoại *",
    email: "Địa chỉ Email *",
    message: "Ghi chú thêm (không bắt buộc)",
    submit: "Đặt lịch hẹn",
    success:
      "Cảm ơn Quý khách. Nhân viên bệnh viện sẽ liên hệ trong thời gian sớm nhất để xác nhận lịch hẹn.",
    error:
      "Hệ thống đang gặp sự cố. Quý khách vui lòng liên hệ hotline để được hỗ trợ trực tiếp.",
  },
  about: {
    title: "Tái Định Nghĩa Trải Nghiệm Khám Chữa Bệnh.",
    intro:
      "Tại Tập đoàn Y khoa VISI, chúng tôi luôn trăn trở làm sao để người bệnh bước vào không gian y tế không còn cảm giác lạnh lẽo, mà thay vào đó là sự thấu hiểu, ấm áp và an tâm tuyệt đối.",
    mission: "Sứ mệnh cốt lõi",
    missionDesc:
      "Phổ cập trải nghiệm y tế thân thiện và nâng cao nhận thức bảo vệ sức khoẻ đôi mắt cho cộng đồng thông qua công nghệ kỹ thuật số.",
    vision: "Tầm nhìn vị lai",
    visionDesc:
      "Trở thành nền tảng y tế số tiên phong tại Việt Nam, kiến tạo sự kết nối liền mạch và minh bạch giữa người bệnh và bệnh viện.",
    teamMembers: "Thành viên dự án",
    ourTalentedTeam: "Hội đồng sáng lập OrcaX",
    ourValues: "Hệ giá trị OrcaX",
    valuesShape: "Sự tận tâm tạo nên chất lượng.",
    focusedOnImpact: "Lấy bệnh nhân làm trung tâm",
    missionCard1:
      "Mọi khâu chuẩn bị từ công nghệ đến quy trình đều nhắm đến sự thoải mái, an toàn và đồng cảm cho tâm lý người đi khám.",
    digitalInnovation: "Đổi mới y tế thông minh",
    missionCard2:
      "Ứng dụng Virtual Reality (VR) và hồ sơ điện tử để thay đổi cách mọi người tương tác với không gian lâm sàng.",
    goals: "Cam kết phát triển",
    inspireGrowth: "Mở rộng hệ sinh thái số",
    missionCard3:
      "Đưa hàng triệu bệnh nhân tiếp cận với những dịch vụ chăm sóc mắt hiện đại chuẩn quốc tế mà không bị giới hạn về rào cản thông tin.",
  },
  experience: {
    title: "Khám Phá Bệnh Viện Qua Góc Nhìn Thực Tế Ảo.",
    subtitle: "Không gian số toàn cảnh",
    quote:
      '"Một bệnh viện thân thiện từ cái nhìn đầu tiên trên màn hình sẽ đem lại tâm lý vững vàng và sự an tâm tuyệt đối khi khách hàng đến trực tiếp cơ sở."',
    brandIdentity: "Toàn cảnh Sảnh Chờ (Reception)",
    brandIdentityDesc:
      "Tham quan và trải nghiệm cách sảnh chờ của bệnh viện được bố trí để xoa dịu lo âu của người bệnh.",
    uiUxStrategy: "Phòng Đo Khúc Xạ",
    uiUxStrategyDesc:
      "Tìm hiểu hệ thống máy móc đo khám thị lực tiên tiến bậc nhất hiện nay dưới góc nhìn người bệnh.",
    digitalMarketing: "Khu Phẫu Thuật Vô Trùng",
    digitalMarketingDesc:
      "Xoá nhòa nỗi sợ bằng cách quan sát quy trình chuẩn hóa các phòng mổ Laser, Phaco hiện đại.",
    productDesign: "Giáo cụ mô phỏng 3D",
    productDesignDesc:
      "Trực quan hoá cấu trúc giải phẫu của nhãn cầu nhằm giúp bệnh nhân dễ hiểu về tình trạng bệnh lý.",
    viewDetails: "Trải nghiệm ngay",
  },
  journey: {
    title: "Chặng Đường Hình Thành Dự Án",
    subtitle: "Dấu ấn & Cột mốc",
    description:
      "Nhìn lại hành trình hiện thực hoá y tưởng khởi nghiệp y khoa số của nhóm sinh viên ĐH FPT.",
  },
  projects: {
    title: "Thử Thách Giải Trí.",
    subtitle: "Minigame nhãn khoa",
  },
  blogs: {
    title: "Kiến thức Mắt & Bệnh lý.",
    subtitle: "Thư viện y khoa",
    readMore: "Xem bài",
    category: "Cẩm nang",
  },
  faq: {
    q1: "VISI.OrcaX có phải là bệnh viện thật không?",
    q2: "Làm thế nào để sử dụng Tour 360°?",
    q3: "Thông tin tư vấn bác sĩ tại đây có chính xác không?",
    q4: "Tôi có thể đặt lịch khám qua hệ thống web này không?",
    q5: "Bệnh viện có tiếp nhận kỹ sư công nghệ không?",
    answer:
      "Đây là dự án Demo mô phỏng mô hình bệnh viện nhãn khoa tương lai bằng hệ thống thực tế ảo. Hệ thống giả lập các chức năng từ tìm hiểu mô hình bệnh viện, đọc dữ liệu y tế trực quan đến giả lập công tác điều phối nhân sự đặt lịch.",
    moreAboutUs: "Khám phá câu chuyện VISI",
  },
  error404: {
    title: "Lạc đường rồi!",
    message:
      "Khu vực này của bệnh viện đang trong quá trình nâng cấp, hoặc bạn đã đi nhầm hành lang. Hãy trở lại vùng sảnh chính nhé.",
    backHome: "Trở về Sảnh Chính",
  },
  error401: {
    title: "Hồ sơ y tế bảo mật.",
    subtitle: "Yêu cầu đăng nhập",
    description:
      "Bạn cần có Căn cước bệnh nhân chuyên định hoặc mật khẩu xác thực do quản trị viên nội bộ cấp để truy cập vào phân vùng hạ tầng hệ thống này.",
    passwordPlaceholder: "Nhập token bảo vệ...",
    submit: "Xác thực y tế",
    wrongPassword: "Mã xác thực không hợp lệ. Hãy kiểm tra lại.",
  },
} as const;

export type Site = typeof SITE;
