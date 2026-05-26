const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Exclude sibling artifacts from Metro's file watcher.
// The mockup-sandbox Vite dev server creates and deletes temp dirs rapidly,
// which causes Metro's FallbackWatcher to crash with ENOENT.
const blockList = [
  new RegExp(
    path.resolve(__dirname, "../../artifacts/mockup-sandbox").replace(/\\/g, "\\\\") + "/.*"
  ),
  new RegExp(
    path.resolve(__dirname, "../../artifacts/api-server").replace(/\\/g, "\\\\") + "/.*"
  ),
];

config.resolver = config.resolver ?? {};
config.resolver.blockList = blockList;

module.exports = config;
