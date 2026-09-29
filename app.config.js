module.exports = ({ config }) => {
  if (process.env.REVENUECAT_RELEASE_BUILD === "true") {
    const key = process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY;
    if (!key || !key.startsWith("appl_")) {
      throw new Error(
        "Production iOS builds require EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY (the Apple public SDK key).",
      );
    }
  }
  return config;
};
