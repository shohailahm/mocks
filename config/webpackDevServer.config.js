'use strict';

const errorOverlayMiddleware = require('react-dev-utils/errorOverlayMiddleware');
const evalSourceMapMiddleware = require('react-dev-utils/evalSourceMapMiddleware');
const noopServiceWorkerMiddleware = require('react-dev-utils/noopServiceWorkerMiddleware');
const paths = require('./paths');
const fs = require('fs');

module.exports = function(proxy, allowedHost) {
  return {
    // Keep host validation enabled, including when no proxy is configured.
    allowedHosts: proxy && allowedHost ? [allowedHost] : 'auto',
    compress: true,
    static: { directory: paths.appPublic, publicPath: '/', watch: true },
    devMiddleware: { publicPath: '/', stats: 'none' },
    client: { logging: 'none', overlay: false },
    hot: true,
    server: process.env.HTTPS === 'true' ? 'https' : 'http',
    historyApiFallback: { disableDotRule: true },
    proxy,
    setupMiddlewares(middlewares, server) {
      if (fs.existsSync(paths.proxySetup)) {
        require(paths.proxySetup)(server.app);
      }
      middlewares.unshift(
        { name: 'eval-source-map', middleware: evalSourceMapMiddleware(server) },
        { name: 'error-overlay', middleware: errorOverlayMiddleware() },
        { name: 'noop-service-worker', middleware: noopServiceWorkerMiddleware() }
      );
      return middlewares;
    },
  };
};
