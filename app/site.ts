export const site = process.env.SITE_URL
  ? new URL(process.env.SITE_URL)
  : undefined;
