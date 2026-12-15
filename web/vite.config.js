export default {
  server: {
    proxy: {
      "/history": "http://127.0.0.1:" + (process.env.PORT || 3001),
      "/scorecard": "http://127.0.0.1:" + (process.env.PORT || 3001),
      "/account": "http://127.0.0.1:" + (process.env.PORT || 3001),
    },
  },
};
