const { withEntitlementsPlist } = require("@expo/config-plugins");

module.exports = function withAppAttest(config) {
  return withEntitlementsPlist(config, (next) => {
    next.modResults["com.apple.developer.devicecheck.appattest-environment"] =
      process.env.EAS_BUILD_PROFILE === "production" ? "production" : "development";
    return next;
  });
};
