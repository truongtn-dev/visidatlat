import { redirect } from "next/navigation";

type LegacyProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function LegacyBaiVietPage({ searchParams }: LegacyProps) {
  const { page } = await searchParams;
  redirect(page ? `/tin-tuc?page=${encodeURIComponent(page)}` : "/tin-tuc");
}
