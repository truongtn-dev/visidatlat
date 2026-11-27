"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

function getRouteMode(pathname: string) {
  if (pathname.startsWith("/trai-nghiem/hanh-trinh")) return "immersive";
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/utility-pages/admin")
  ) {
    return "admin";
  }
  return "default";
}

export default function RouteDisplayMode() {
  const pathname = usePathname() || "/";

  useLayoutEffect(() => {
    const mode = getRouteMode(pathname);
    document.body.dataset.routeMode = mode;
  }, [pathname]);

  return null;
}
