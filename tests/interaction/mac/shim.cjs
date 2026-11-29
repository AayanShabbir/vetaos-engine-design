// Replaces the rig's Linux/Vulkan Chromium flags with Mac Metal defaults, without editing the repo.
const Module = require('module');
const orig = Module.prototype.require;
Module.prototype.require = function (id) {
  const m = orig.apply(this, arguments);
  if (/(^|[\\/])harness(\.cjs)?$/.test(id) && m && m.getChromiumLaunchOptions && !m.__macPatched) {
    m.getChromiumLaunchOptions = () => ({
      executablePath: process.env.CHROMIUM_PATH, headless: false,
      args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=metal'],
    });
    m.__macPatched = true;
  }
  return m;
};
