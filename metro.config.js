const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const androidBuildPath = path
  .resolve(__dirname, 'android', 'app', 'build')
  .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const androidCxxPath = path
  .resolve(__dirname, 'android', 'app', '.cxx')
  .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const config = {
  resolver: {
    blockList: [new RegExp(`^${androidBuildPath}`), new RegExp(`^${androidCxxPath}`)],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
