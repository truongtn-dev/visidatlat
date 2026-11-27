import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { SITE } from "@/lib/site";
import Form401 from "@/components/Form401";

export const metadata: Metadata = {
  title: "Trang bảo vệ mật khẩu",
  description: SITE.error401.description,
  alternates: {
    canonical: "/401",
  },
  robots: { index: false, follow: false },
};

export default function Page401() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 bg-gray-50 pt-20 pb-8">
      <Lock className="w-12 h-12 sm:w-14 sm:h-14 text-orcax-blue mb-6" />
      <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-orcax-dark text-center break-words px-2">
        {SITE.error401.title}
      </h1>
      <p className="mt-2 text-gray-600 text-center max-w-md text-sm sm:text-base px-2">
        {SITE.error401.description}
      </p>
      <div className="mt-6 sm:mt-8 w-full max-w-sm px-2">
        <Form401 />
      </div>
    </div>
  );
}
