export default {
  server: {
    proxy: { "/account": "http://127.0.0.1:" + (process.env.PORT || 3001) },
  },
};
