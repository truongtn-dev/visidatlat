"use client";

import { useEffect } from "react";

/**
 * Kích hoạt animation GSAP ScrollTrigger cho các section:
 * Ảnh và nội dung fade-in + slide up (bay lên mượt mà) lần lượt khi cuộn vào vùng nhìn thấy.
 * Đã tối ưu trigger từng phần tử để không bị animate sớm trước khi cuộn tới.
 */
export default function AboutUsAnimated() {
  useEffect(() => {
    // Luôn luôn cấp quyền hiển thị ngay khi mounted để tránh lỗi trắng trang
    document.body.classList.add("js-loading-ready");

    // Fail-safe: Nếu script không chạy được hoặc bị lỗi, hiển thị tất cả sau 5s
    const failSafeTimer = setTimeout(() => {
      document.body.classList.add("js-reveal-all");
    }, 5000);

    let ctx: any;
    let waitTimer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;

    const run = () => {
      const gsap = (window as any).gsap;
      const ScrollTrigger = (window as any).ScrollTrigger;

      if (!gsap || !ScrollTrigger) return;

      // Tranh overhead tren mobile/reduced-motion va giam TBT
      if (
        window.matchMedia("(max-width: 991px)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      if (typeof gsap.registerPlugin === "function") {
        gsap.registerPlugin(ScrollTrigger);
      }

      // Đăng ký ctx để cleanup GSAP an toàn
      ctx = gsap.context(() => {
        // 1. Animate các content text riêng (Title, Subtitle, Description, Button)
        const textElements = document.querySelectorAll<HTMLElement>(
          ".about-us-reveal-subtitle, .section-subtile-wrap, .about-us-reveal-title, .zigzag-title, .section-title, .about-us-reveal-desc, .zigzag-desc, .blog-section-details, .about-us-reveal-btn",
        );

        textElements.forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 40 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 90%", // Trigger khi chạm 90% màn hình
                toggleActions: "play none none reverse",
              },
            },
          );
        });

        // 2. Animate các layout có dạng lưới/card theo dạng Batch báo chùm (để có staggger đồng đều trong cùng hàng)
        // Áp dụng cho Zigzag, Team Card, Split Image, Bento, Review Card, v.v.
        const cardElements = document.querySelectorAll<HTMLElement>(
          ".about-us-reveal-img, .zigzag-item, .split-image-wrap, .team-member-card, .about-us-image-item, .bento-item, .review-card",
        );

        cardElements.forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 80, scale: 0.95 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                toggleActions: "play none none reverse",
              },
            },
          );
        });
      });
    };

    const runWhenReady = () => {
      const gsap = (window as any).gsap;
      const scrollTrigger = (window as any).ScrollTrigger;

      if (gsap && scrollTrigger) {
        run();
        return;
      }

      attempts += 1;
      if (attempts > 40) return;
      waitTimer = setTimeout(runWhenReady, 150);
    };

    waitTimer = setTimeout(runWhenReady, 300);

    return () => {
      if (waitTimer) clearTimeout(waitTimer);
      if (failSafeTimer) clearTimeout(failSafeTimer);
      if (ctx) ctx.revert(); // Dọn dẹp tất cả ScrollTrigger và Animations của component này
    };
  }, []);

  return null;
}
