export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  author: string;
  heroImage: string;
  clinicalReviewer?: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
  }>;
};

export const ARTICLES: Article[] = [
  {
    slug: "chan-thuong-nhan-cau-tre-em-day-chun-khung-gio-vang",
    title:
      "Chấn thương nhãn cầu do dây chun ở trẻ em: xử trí trong khung giờ vàng để bảo tồn thị lực",
    excerpt:
      "Case thực tế giúp phụ huynh nhận diện dấu hiệu cấp cứu nhãn khoa, tránh xử trí sai tại nhà và đưa trẻ đến cơ sở có khả năng phẫu thuật mắt kịp thời.",
    category: "Cấp cứu nhãn khoa",
    tags: ["chấn thương mắt", "khung giờ vàng", "cấp cứu nhãn khoa"],
    publishedAt: "2026-03-10",
    updatedAt: "2026-03-10",
    readTime: "8 phút đọc",
    author: "Trung tâm chuyên môn nhãn khoa VISI",
    clinicalReviewer: "BS CKII Nguyễn Hữu Đức",
    heroImage: "/images/visidalat.jpg",
    sections: [
      {
        heading: "Tình huống lâm sàng thường gặp",
        paragraphs: [
          "Chấn thương mắt do dây chun, vật bắn đàn hồi hoặc đồ chơi có lực bật cao là nhóm tai nạn thường gặp ở trẻ em và thanh thiếu niên.",
          "Bệnh nhân có thể vào viện với đau nhức dữ dội, đỏ mắt, chảy nước mắt, sợ ánh sáng, nhìn mờ hoặc không mở được mắt bên tổn thương.",
        ],
      },
      {
        heading: "Dấu hiệu cần cấp cứu ngay",
        paragraphs: [
          "Giảm thị lực đột ngột, mắt biến dạng, xuất huyết tiền phòng, đau tăng nhanh hoặc nghi có dị vật xuyên nhãn cầu đều là dấu hiệu báo động.",
          "Trong các tình huống này, tự nhỏ thuốc không kê đơn hoặc chườm nóng có thể làm chậm thời gian can thiệp và tăng nguy cơ biến chứng.",
        ],
      },
      {
        heading: "Xử trí ban đầu trước khi đến bệnh viện",
        paragraphs: [
          "Không dụi mắt, không đè ép nhãn cầu và không cố lấy dị vật ra ngoài. Có thể che mắt nhẹ bằng vật bảo vệ sạch, tránh tạo áp lực lên mắt.",
          "Đưa người bệnh đến cơ sở có khả năng cấp cứu nhãn khoa càng sớm càng tốt, ưu tiên nơi có ekip phẫu thuật mắt và hệ thống chẩn đoán hình ảnh phù hợp.",
        ],
      },
      {
        heading: "Giá trị của khung giờ vàng trong cấp cứu nhãn khoa",
        paragraphs: [
          "Với nhiều ca chấn thương nhãn cầu, thời gian từ chấn thương đến xử trí chuyên khoa là yếu tố quyết định tiên lượng thị lực sau này.",
          "Đánh giá sớm và can thiệp đúng quy trình giúp giảm nguy cơ nhiễm trùng nội nhãn, sẹo giác mạc, tăng nhãn áp thứ phát và tổn thương võng mạc.",
        ],
      },
    ],
  },
  {
    slug: "bao-ve-mat-khi-dung-man-hinh",
    title: "Bảo vệ mắt khi dùng màn hình 8 giờ mỗi ngày: hướng dẫn thực tế",
    excerpt:
      "Những thói quen nhỏ nhưng hiệu quả giúp giảm mỏi mắt, khô mắt và nhức đầu khi học tập, làm việc trên máy tính liên tục.",
    category: "Sức khỏe mắt",
    tags: ["20-20-20", "khô mắt", "mỏi mắt số"],
    publishedAt: "2026-03-03",
    updatedAt: "2026-03-08",
    readTime: "6 phút đọc",
    author: "Nhóm Orcax",
    heroImage: "/images/banner-bg.jpg",
    sections: [
      {
        heading: "Vì sao mắt mệt nhanh khi nhìn màn hình?",
        paragraphs: [
          "Khi nhìn màn hình lâu, tần suất chớp mắt giảm đáng kể. Lớp phim nước mắt bốc hơi nhanh hơn, gây cảm giác khô rát và cộm mắt.",
          "Bên cạnh đó, độ tương phản kém, ánh sáng chói hoặc tư thế ngồi sai khiến cơ điều tiết phải hoạt động quá mức, tạo ra mỏi mắt kéo dài.",
        ],
      },
      {
        heading: "Quy tắc 20-20-20 áp dụng đúng cách",
        paragraphs: [
          "Mỗi 20 phút, nhìn xa khoảng 20 feet (6 mét) trong ít nhất 20 giây. Đây là cách đơn giản nhất để cơ mắt được thư giãn ngắn hạn.",
          "Bạn có thể đặt nhắc lịch bằng đồng hồ hoặc tích hợp trong ứng dụng làm việc. Quan trọng là duy trì đều đặn, không chờ đến khi mắt nhức mới nghỉ.",
        ],
      },
      {
        heading: "Checklist thiết lập góc làm việc",
        paragraphs: [
          "Giữ màn hình cách mắt 50-70cm, mép trên màn hình ngang hoặc thấp hơn tầm mắt một chút. Tránh để đèn chiếu trực tiếp vào mắt hoặc phản xạ lên màn hình.",
          "Nếu phòng quá tối, đồng tử phải thay đổi liên tục khi nhìn màn hình sáng. Hãy cân bằng ánh sáng phòng và giảm độ sáng màn hình vào buổi tối.",
        ],
      },
    ],
  },
  {
    slug: "dau-hieu-can-kham-mat-som",
    title: "7 dấu hiệu cho thấy bạn nên khám mắt sớm",
    excerpt:
      "Mờ mắt, chói sáng, đau đầu hay nhìn đôi không nên bỏ qua. Nhận biết sớm giúp phòng ngừa biến chứng thị lực về sau.",
    category: "Cẩm nang",
    tags: ["khám mắt", "dấu hiệu cảnh báo", "thị lực"],
    publishedAt: "2026-02-26",
    updatedAt: "2026-03-07",
    readTime: "5 phút đọc",
    author: "Nhóm Orcax",
    heroImage: "/images/banner-bg.jpg",
    sections: [
      {
        heading: "Các dấu hiệu cảnh báo phổ biến",
        paragraphs: [
          "Nếu bạn thường xuyên nhìn mờ, phải nheo mắt, đau đầu vùng trán sau khi đọc chữ nhỏ hoặc dùng điện thoại, hãy cân nhắc kiểm tra khúc xạ.",
          "Tình trạng chói sáng bất thường, thấy quầng sáng quanh đèn hoặc giảm thị lực về đêm cũng là dấu hiệu cần đi khám sớm.",
        ],
      },
      {
        heading: "Dấu hiệu cần ưu tiên đi khám ngay",
        paragraphs: [
          "Đột ngột giảm thị lực một bên mắt, nhìn méo hình, ruồi bay tăng nhanh hoặc đau nhức dữ dội đi kèm đỏ mắt là nhóm triệu chứng không nên trì hoãn.",
          "Khám sớm giúp xác định đúng nguyên nhân, đặc biệt với các bệnh lý đáy mắt và nhãn áp vốn dễ diễn tiến âm thầm.",
        ],
      },
    ],
  },
  {
    slug: "huong-dan-ve-sinh-kinh-ap-trong",
    title: "Hướng dẫn vệ sinh kính áp tròng đúng chuẩn cho người mới",
    excerpt:
      "Từ thao tác rửa tay, làm sạch lens đến thời gian đeo an toàn: những nguyên tắc quan trọng để bảo vệ giác mạc.",
    category: "Kính & phụ kiện",
    tags: ["kính áp tròng", "vệ sinh lens", "giác mạc"],
    publishedAt: "2026-02-18",
    updatedAt: "2026-03-05",
    readTime: "7 phút đọc",
    author: "Nhóm Orcax",
    heroImage: "/images/banner-bg.jpg",
    sections: [
      {
        heading: "Nguyên tắc bắt buộc trước khi chạm vào lens",
        paragraphs: [
          "Rửa tay bằng xà phòng dịu nhẹ và lau khô bằng khăn sạch không xơ. Tuyệt đối không dùng nước máy để rửa lens.",
          "Hộp lens cần được thay định kỳ. Dung dịch ngâm mới phải thay hằng ngày, không tái sử dụng dung dịch cũ.",
        ],
      },
      {
        heading: "Thời gian đeo an toàn",
        paragraphs: [
          "Không đeo lens quá thời lượng nhà sản xuất khuyến nghị. Tránh ngủ qua đêm khi không phải loại lens chuyên dụng cho ngủ.",
          "Nếu có dấu hiệu cộm, đỏ hoặc chảy nước mắt kéo dài, tháo lens ngay và đi khám để tránh tổn thương bề mặt giác mạc.",
        ],
      },
    ],
  },
  {
    slug: "anh-sang-xanh-co-thuc-su-nguy-hiem",
    title: "Ánh sáng xanh có thực sự nguy hiểm cho mắt?",
    excerpt:
      "Giải thích đúng về tác động của ánh sáng xanh, khi nào nên lọc ánh sáng và cách dùng thiết bị hợp lý trong đời sống hàng ngày.",
    category: "Hiểu đúng về mắt",
    tags: ["ánh sáng xanh", "thiết bị số", "giấc ngủ"],
    publishedAt: "2026-02-09",
    updatedAt: "2026-03-04",
    readTime: "6 phút đọc",
    author: "Nhóm Orcax",
    heroImage: "/images/banner-bg.jpg",
    sections: [
      {
        heading: "Tác động thật sự của ánh sáng xanh",
        paragraphs: [
          "Ở cường độ thông thường từ thiết bị cá nhân, ánh sáng xanh chưa phải nguyên nhân trực tiếp gây tổn thương võng mạc như nhiều người lo lắng.",
          "Tuy nhiên, sử dụng thiết bị ban đêm kéo dài có thể ảnh hưởng nhịp sinh học và chất lượng giấc ngủ, gián tiếp làm mắt mệt hơn vào hôm sau.",
        ],
      },
      {
        heading: "Nên làm gì trong thực tế",
        paragraphs: [
          "Ưu tiên giảm độ sáng màn hình, giữ khoảng cách hợp lý, bật chế độ màu ấm vào buổi tối và hạn chế dùng thiết bị sát giờ ngủ.",
          "Kính lọc ánh sáng xanh có thể hỗ trợ sự dễ chịu trong một số bối cảnh, nhưng không thay thế cho thói quen thị giác đúng cách.",
        ],
      },
    ],
  },
];

export function getArticleBySlug(slug: string) {
  return ARTICLES.find((article) => article.slug === slug);
}
