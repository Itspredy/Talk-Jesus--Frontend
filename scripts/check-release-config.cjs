const config = require("../eas.json");
if (process.env.EAS_BUILD_PROFILE === "production") {
  const url = process.env.EXPO_PUBLIC_API_URL || config.build.production.env.EXPO_PUBLIC_API_URL;
  if (!url || !url.startsWith("https://") || /staging|localhost|127\.0\.0\.1/i.test(url)) {
    throw new Error("Production builds require the production HTTPS chat backend.");
  }
}
