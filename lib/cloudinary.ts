type CloudinaryOptions = {
  width?: number;
  height?: number;
  crop?: "fill" | "fit" | "scale" | "thumb";
  quality?: "auto" | number;
  format?: "auto" | "webp" | "avif" | "jpg" | "png";
};

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();

function normalizePublicId(publicId: string) {
  return publicId
    .trim()
    .replace(/^\/+/, "")
    .replace(/^image\/upload\//, "");
}

export function getCloudinaryImageUrl(
  publicId: string,
  options: CloudinaryOptions = {},
) {
  if (!cloudName || !publicId?.trim()) return undefined;

  const transforms: string[] = [];
  const width = options.width;
  const height = options.height;
  const crop = options.crop || "fill";
  const quality = options.quality ?? "auto";
  const format = options.format ?? "auto";

  transforms.push(`f_${format}`);
  transforms.push(`q_${quality}`);

  if (width) transforms.push(`w_${width}`);
  if (height) transforms.push(`h_${height}`);
  if (width || height) transforms.push(`c_${crop}`);

  const publicPath = normalizePublicId(publicId);
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms.join(",")}/${publicPath}`;
}

export function resolveExperienceImage(
  cloudinaryPublicId: string | undefined,
  fallbackLocalImage: string,
  options: CloudinaryOptions = {},
) {
  const cloudinaryUrl = cloudinaryPublicId
    ? getCloudinaryImageUrl(cloudinaryPublicId, options)
    : undefined;

  return cloudinaryUrl || fallbackLocalImage;
}
