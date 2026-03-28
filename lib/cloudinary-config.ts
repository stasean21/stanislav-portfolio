import { getPublicEnv, getServerEnv } from "@/lib/env";

export function getCloudinaryBrowserConfig() {
  const { cloudinaryCloudName, cloudinaryUploadPreset } = getPublicEnv();

  return {
    cloudName: cloudinaryCloudName,
    uploadPreset: cloudinaryUploadPreset,
    uploadUrl: cloudinaryCloudName
      ? `https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/auto/upload`
      : "",
  };
}

export function getCloudinaryServerConfig() {
  const {
    cloudinaryCloudName,
    cloudinaryApiKey,
    cloudinaryApiSecret,
    cloudinaryUploadPreset,
  } = getServerEnv();

  return {
    cloudName: cloudinaryCloudName,
    apiKey: cloudinaryApiKey,
    apiSecret: cloudinaryApiSecret,
    uploadPreset: cloudinaryUploadPreset,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/auto/upload`,
  };
}
