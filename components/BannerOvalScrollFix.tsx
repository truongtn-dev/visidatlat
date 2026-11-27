"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

const DEBUG_BANNER_SCROLL =
  process.env.NEXT_PUBLIC_DEBUG_BANNER_SCROLL === "true";

/**
 * Zoom cả khối Logo O khi cuộn trang (GSAP ScrollTrigger).
 * Được tối ưu bằng cách thay đổi width/height thay vì scale để tránh méo hình
 * và đảm bảo tâm luôn ở giữa viewport.
 */
export default function BannerOvalScrollFix() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (pathname !== "/") return;

    let ctx: any;
    let waitTimer: ReturnType<typeof setTimeout> | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;

    const BANNER_TRIGGER_ID = "banner-oval-scroll";

    const debugLog = (...args: unknown[]) => {
      if (!DEBUG_BANNER_SCROLL) return;
      // eslint-disable-next-line no-console
      console.log("[BannerOvalScrollFix]", ...args);
    };

    const setMobileSafeMode = (enabled: boolean) => {
      const triggerEl = document.querySelector(".banner-vh-wrap");
      if (!triggerEl) return;
      triggerEl.classList.toggle("banner-safe-mode", enabled);
      debugLog("mobile-safe-mode", enabled ? "enabled" : "disabled");
    };

    const resetBannerToSafeState = (gsap?: any) => {
      const selectors = [
        ".after-banner-ticker-wrap",
        ".after-banner-content-wrap",
        ".banner-content-bottom",
        ".banner-sticky-wrap",
        ".banner-wrapper",
        ".after-banner-wrapper",
        ".after-banner-inner",
        ".banner-letter-o",
        ".banner-bg-image",
        ".banner-letters-flex",
      ];

      if (gsap) {
        selectors.forEach((selector) =>
          gsap.set(selector, { clearProps: "all" }),
        );
      }

      // Fail-safe: đảm bảo nội dung banner luôn nhìn thấy kể cả khi GSAP init lỗi.
      const contentWrap = document.querySelector(
        ".after-banner-content-wrap",
      ) as HTMLElement | null;
      const tickerWrap = document.querySelector(
        ".after-banner-ticker-wrap",
      ) as HTMLElement | null;
      const contentBottom = document.querySelector(
        ".banner-content-bottom",
      ) as HTMLElement | null;

      if (contentWrap) {
        contentWrap.style.opacity = "1";
        contentWrap.style.visibility = "visible";
        contentWrap.style.transform = "none";
      }
      if (tickerWrap) {
        tickerWrap.style.opacity = "1";
        tickerWrap.style.visibility = "visible";
      }
      if (contentBottom) {
        contentBottom.style.opacity = "1";
      }

      debugLog("reset-banner-safe-state", { hasGsap: Boolean(gsap) });
    };

    const killBannerTriggers = (ScrollTrigger: any) => {
      ScrollTrigger.getAll().forEach((st: any) => {
        if (
          st.vars?.id === BANNER_TRIGGER_ID ||
          st.trigger?.classList?.contains("banner-vh-wrap")
        ) {
          st.kill();
        }
      });
    };

    const initGSAP = () => {
      const gsap = (window as any).gsap;
      const ScrollTrigger = (window as any).ScrollTrigger;
      if (!gsap || !ScrollTrigger) {
        resetBannerToSafeState();
        debugLog("init-skip", "gsap-or-scrolltrigger-missing");
        return;
      }

      const wrapper = document.querySelector(
        ".after-banner-wrapper",
      ) as HTMLElement;
      const triggerEl = document.querySelector(".banner-vh-wrap");
      const flexEl = document.querySelector(
        ".banner-letters-flex",
      ) as HTMLElement;
      if (!wrapper || !triggerEl || !flexEl) {
        resetBannerToSafeState(gsap);
        debugLog("init-skip", "missing-banner-elements");
        return;
      }

      killBannerTriggers(ScrollTrigger);

      // Không chạy animation cuộn zoom trên màn hình mobile (<= 991px)
      if (window.innerWidth <= 991) {
        setMobileSafeMode(true);
        resetBannerToSafeState(gsap);
        debugLog("init-mobile", window.innerWidth);
        return;
      }

      setMobileSafeMode(false);
      debugLog("init-desktop", window.innerWidth);

      ctx = gsap.context(() => {
        const getFlexOffset = () => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const wrapperRect = wrapper.getBoundingClientRect();
          const oCenterX = wrapperRect.left + wrapperRect.width / 2;
          const oCenterY = wrapperRect.top + wrapperRect.height / 2;
          return {
            x: vw / 2 - oCenterX,
            y: vh / 2 - oCenterY,
          };
        };

        // Reset trạng thái ban đầu
        resetBannerToSafeState(gsap);
        gsap.set(".after-banner-content-wrap", {
          opacity: 0,
          y: 20,
          visibility: "visible",
        });
        gsap.set(".after-banner-ticker-wrap", {
          opacity: 0,
          visibility: "visible",
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            id: BANNER_TRIGGER_ID,
            trigger: triggerEl,
            start: "top top",
            end: "bottom top",
            scrub: true, // "Direct" scroll feeling
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              gsap.set(wrapper, { clearProps: "x,y,width,height" });
              gsap.set(flexEl, { clearProps: "x,y" });
            },
          },
        });

        // 0. Fade out initial banner details
        tl.to(
          ".banner-content-bottom",
          {
            opacity: 0,
            duration: 0.2,
          },
          0,
        );

        // 1. Giãn nở O bằng width/height (chuẩn Arooth)
        tl.to(
          wrapper,
          {
            width: "100vw",
            height: "100vh",
            ease: "power1.inOut",
            duration: 0.6,
          },
          0,
        );

        // 2. Dịch chuyển flex container để tâm O cố định ở giữa viewport
        tl.to(
          flexEl,
          {
            x: () => getFlexOffset().x,
            y: () => getFlexOffset().y,
            ease: "power1.inOut",
            duration: 0.6,
          },
          0,
        );

        // 3. Bo góc vuông dần
        tl.to(
          ".after-banner-inner",
          {
            borderRadius: "0px",
            ease: "power1.inOut",
            duration: 0.6,
          },
          0,
        );

        // 4. Mờ viền xanh của O
        tl.to(
          ".banner-letter-o",
          {
            opacity: 0,
            duration: 0.3,
          },
          0,
        );

        // 5. Ảnh nền zoom nhẹ (Total duration 1.0)
        tl.fromTo(
          ".banner-bg-image",
          { scale: 1 },
          { scale: 1.1, ease: "none", duration: 1.0 },
          0,
        );

        // 6. HIỆN TEXT "MÀU CHUẨN" (Reach 100% opacity at 0.6 of timeline)
        tl.to(
          ".after-banner-content-wrap",
          {
            opacity: 1,
            y: 0,
            ease: "power2.out",
            duration: 0.4,
          },
          0.2,
        );

        // 7. HIỆN TICKER INSTANT (Khi zoom vừa đạt full màn hình, ở timeline 0.6)
        tl.set(".after-banner-ticker-wrap", { opacity: 1 }, 0.6);

        ScrollTrigger.refresh();
        debugLog("timeline-ready");
      });
    };

    const initWhenReady = () => {
      const gsap = (window as any).gsap;
      const scrollTrigger = (window as any).ScrollTrigger;

      if (gsap && scrollTrigger) {
        debugLog("init-when-ready", "ready");
        initGSAP();
        return;
      }

      attempts += 1;
      if (attempts > 40) {
        resetBannerToSafeState();
        debugLog("init-give-up", { attempts });
        return;
      }
      debugLog("init-retry", { attempts });
      waitTimer = setTimeout(initWhenReady, 150);
    };

    const onViewportChange = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        debugLog("viewport-change", window.innerWidth);
        initGSAP();
      }, 180);
    };

    const onPageShow = () => {
      debugLog("pageshow");
      initGSAP();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        debugLog("visibility-visible");
        initGSAP();
      }
    };

    waitTimer = setTimeout(initWhenReady, 300);
    window.addEventListener("resize", onViewportChange, { passive: true });
    window.addEventListener("orientationchange", onViewportChange, {
      passive: true,
    });
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (waitTimer) clearTimeout(waitTimer);
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("orientationchange", onViewportChange);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (ctx) ctx.revert();

      const ScrollTrigger = (window as any).ScrollTrigger;
      if (ScrollTrigger) {
        killBannerTriggers(ScrollTrigger);
      }
      setMobileSafeMode(false);
      debugLog("cleanup");
    };
  }, [pathname]);

  return null;
}
