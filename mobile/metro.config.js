const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver = config.resolver ?? {};
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

// Exclude sibling artifacts from Metro's file watcher.
// The mockup-sandbox Vite dev server creates and deletes temp dirs rapidly,
// which causes Metro's FallbackWatcher to crash with ENOENT.
const blockList = [
  new RegExp(
    path.resolve(projectRoot, "../../artifacts/mockup-sandbox").replace(/\\/g, "\\\\") + "/.*"
  ),
  new RegExp(
    path.resolve(projectRoot, "../../artifacts/api-server").replace(/\\/g, "\\\\") + "/.*"
  ),
];

config.resolver.blockList = blockList;

module.exports = config;
