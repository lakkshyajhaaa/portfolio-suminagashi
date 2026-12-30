const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const site = {
  /** Set NEXT_PUBLIC_SITE_URL when a custom domain is in use. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (productionHost ? `https://${productionHost}` : "http://localhost:3000"),
  name: "Lakkshya Jha",
  role: "AI Engineer & Full-Stack Developer",
  email: "3127.lakkshyajha@gmail.com",
  github: "https://github.com/lakkshyajhaaa",
  linkedin: "https://linkedin.com/in/lakkshyajha",
};
