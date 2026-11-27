import { redirect } from "next/navigation";

type LegacyProps = { params: Promise<{ slug: string }> };

export default async function LegacyBaiVietSlugPage({ params }: LegacyProps) {
  const { slug } = await params;
  redirect(`/tin-tuc/${slug}`);
}
