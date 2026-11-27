const { getDefaultConfig } = require('@react-native/metro-config');

const config = getDefaultConfig(__dirname);

// Keep Metro's file watcher off Gradle/CMake folders: on Windows its handles lock them ("Access is denied").
config.resolver.blockList = [
  ...[config.resolver.blockList].flat().filter(Boolean),
  /[\/\\]android[\/\\](app[\/\\])?(build|\.gradle|\.cxx|\.kotlin)([\/\\].*)?$/,
  /[\/\\]\.rn-builds([\/\\].*)?$/,
];

module.exports = config;
