"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/site";
import Link from "next/link";

const faqData = [
  {
    question: SITE.faq.q1,
    answer: SITE.faq.answer,
  },
  {
    question: SITE.faq.q2,
    answer:
      'Tour 360° được tích hợp ngay trên website. Bạn chỉ cần nhấn vào nút "Trải nghiệm 360°" ở menu hoặc trang chủ để bắt đầu tham quan không gian bệnh viện một cách trực quan nhất.',
  },
  {
    question: SITE.faq.q3,
    answer:
      "Các thông tin y khoa và tư vấn sơ bộ được đội ngũ cố vấn chuyên môn và bác sĩ từ đối tác VISI kiểm duyệt, đảm bảo tính khoa học và thực tiễn cho người dùng dự án.",
  },
  {
    question: SITE.faq.q4,
    answer:
      "Hoàn toàn được. Hệ thống cung cấp form đặt khám trực tuyến thông minh, cho phép bạn chọn ngày giờ và nhận thông báo xác nhận tự động qua email.",
  },
  {
    question: SITE.faq.q5,
    answer:
      "OrcaX luôn đón chào các cộng tác viên kỹ thuật và lập trình viên trẻ. Chúng tôi tin rằng sự kết hợp giữa Y tế và Công nghệ là tương lai bền vững.",
  },
];

export default function FAQSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const borderRefs = useRef<Array<HTMLDivElement | null>>([]);
  const answerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const runningAnimations = useRef<Animation[]>([]);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    runningAnimations.current.forEach((anim) => anim.cancel());
    runningAnimations.current = [];

    if (reduceMotion) {
      return;
    }

    if (activeIndex === null) {
      borderRefs.current.forEach((el) => {
        if (!el) return;
        el.style.transformOrigin = "left center";
        el.style.opacity = "0";
        el.style.transform = "scaleX(0)";
      });

      answerRefs.current.forEach((el) => {
        if (!el) return;
        el.style.transform = "translate3d(-28px, 0, 0)";
        el.style.opacity = "0";
        el.style.filter = "blur(8px)";
        el.style.clipPath = "inset(0 100% 0 0)";

        const childNodes = Array.from(el.children) as HTMLElement[];
        childNodes.forEach((child) => {
          child.style.transform = "translate3d(-18px, 0, 0)";
          child.style.opacity = "0";
          child.style.filter = "blur(6px)";
        });
      });

      return;
    }

    borderRefs.current.forEach((el, index) => {
      if (!el) return;
      const isActive = index === activeIndex;
      el.style.transformOrigin = "left center";
      el.style.opacity = isActive ? "1" : "0";
      el.style.transform = isActive ? "scaleX(1)" : "scaleX(0)";
    });

    const activeBorder = borderRefs.current[activeIndex];
    const activeAnswer = answerRefs.current[activeIndex];

    if (!activeBorder || !activeAnswer) {
      return;
    }

    // Lock baseline state so reveal is strictly horizontal.
    activeAnswer.style.transform = "translate3d(-28px, 0, 0)";
    activeAnswer.style.opacity = "0";
    activeAnswer.style.filter = "blur(8px)";
    activeAnswer.style.clipPath = "inset(0 100% 0 0)";

    const borderAnim = activeBorder.animate(
      [
        { opacity: 0, transform: "scaleX(0)" },
        { opacity: 1, transform: "scaleX(1)" },
      ],
      {
        duration: 560,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );
    runningAnimations.current.push(borderAnim);

    const answerAnim = activeAnswer.animate(
      [
        {
          opacity: 0,
          transform: "translate3d(-28px, 0, 0)",
          filter: "blur(8px)",
          clipPath: "inset(0 100% 0 0)",
        },
        {
          opacity: 1,
          transform: "translate3d(0, 0, 0)",
          filter: "blur(0)",
          clipPath: "inset(0 0 0 0)",
        },
      ],
      {
        duration: 620,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );
    runningAnimations.current.push(answerAnim);

    const childNodes = Array.from(activeAnswer.children) as HTMLElement[];
    childNodes.forEach((child, idx) => {
      child.style.transform = "translate3d(-18px, 0, 0)";
      child.style.opacity = "0";
      child.style.filter = "blur(6px)";
      const childAnim = child.animate(
        [
          {
            opacity: 0,
            transform: "translate3d(-18px, 0, 0)",
            filter: "blur(6px)",
          },
          { opacity: 1, transform: "translate3d(0, 0, 0)", filter: "blur(0)" },
        ],
        {
          duration: 430,
          delay: 120 + idx * 70,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        },
      );
      runningAnimations.current.push(childAnim);
    });

    return () => {
      runningAnimations.current.forEach((anim) => anim.cancel());
      runningAnimations.current = [];
    };
  }, [activeIndex]);

  return (
    <section className="section faq faq-section-v2">
      <div className="container">
        <div className="section-title-wrapper margin-bottom">
          <div className="section-subtile-wrap">
            <div
              data-wf--subtitle--variant="borders"
              className="subtitle-wrap w-variant-89dd2e21-7faa-27ca-a536-110057684450"
            >
              <div className="subtitle-flex-wrap">
                <img
                  src="/images/subtitle-icon.svg"
                  loading="lazy"
                  alt="Subtitle Icon"
                  className="subtitle-icon"
                />
                <div className="subtitle-text">FAQ</div>
              </div>
            </div>
          </div>
          <h2 className="section-title">
            Câu Hỏi <span className="section-title-mark">Thường Gặp</span>
          </h2>
        </div>
        <div className="faqv2-wrapper">
          <div className="faqv2-track">
            {faqData.map((item, index) => {
              const isActive = activeIndex === index;
              const hasActiveCard = activeIndex !== null;
              const serialNum = (index + 1).toString().padStart(2, "0");

              return (
                <div
                  key={index}
                  className={`faqv2-card _${serialNum} ${isActive ? "active" : ""}`}
                  style={{
                    width: isActive
                      ? "37%"
                      : hasActiveCard
                        ? "calc((63% - 1.2rem) / 4)"
                        : "calc((100% - 1.2rem) / 5)",
                  }}
                  onClick={() => {
                    setActiveIndex((prev) => (prev === index ? null : index));
                  }}
                >
                  <div
                    className="faqv2-border-reveal"
                    aria-hidden="true"
                    ref={(el) => {
                      borderRefs.current[index] = el;
                    }}
                  ></div>
                  <div className="faqv2-content">
                    <div className="faqv2-top">
                      <div
                        className={`faqv2-serial _${serialNum}`}
                      >{`QUESTION ${serialNum}`}</div>
                      <div className="faqv2-icon-wrap">
                        <img
                          src="/images/faq-plus.svg"
                          loading="lazy"
                          alt="Plus"
                          className={`faqv2-plus _${serialNum}`}
                        />
                        <img
                          src="/images/faq-minus.svg"
                          loading="lazy"
                          alt="Minus"
                          className={`faqv2-minus _${serialNum}`}
                        />
                      </div>
                    </div>
                    <div className="faqv2-bottom">
                      <div className={`faqv2-question-wrap _${serialNum}`}>
                        <div className="faqv2-question">{item.question}</div>
                      </div>
                      <div className={`faqv2-ans-wrap _${serialNum}`}>
                        <div
                          className="faqv2-ans-content"
                          ref={(el) => {
                            answerRefs.current[index] = el;
                          }}
                        >
                          <h4 className="faqv2-ans-title">Câu Trả Lời</h4>
                          <div className="faqv2-ans-divider"></div>
                          <p className="faqv2-details">{item.answer}</p>
                          <div className="faqv2-button-wrap">
                            <Link
                              href="/gioi-thieu"
                              className="primary-button w-inline-block"
                            >
                              <div className="primary-button-flex">
                                <div className="primary-button-text-wrap">
                                  <div className="primary-button-text">
                                    Tìm Hiểu Thêm
                                  </div>
                                  <div className="primary-button-text-hover">
                                    Tìm Hiểu Thêm
                                  </div>
                                </div>
                                <div className="primary-button-arrow-wrapper">
                                  <div className="primary-button-arrow-wrap">
                                    <img
                                      src="/images/button-arrow.svg"
                                      loading="lazy"
                                      alt="Arrow"
                                      className="primary-button-arrow"
                                    />
                                    <img
                                      src="/images/button-arrow.svg"
                                      loading="lazy"
                                      alt="Arrow"
                                      className="primary-button-arrow-hover"
                                    />
                                  </div>
                                </div>
                              </div>
                              <div className="primary-button-hover-bg"></div>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className={`faqv2-bg-shape _${serialNum}`}></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
