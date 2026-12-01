// Let Metro bundle the shared booking core that lives one level up (../shared),
// which the website uses too.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, "../shared")];
module.exports = config;
