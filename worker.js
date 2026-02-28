export default {
  async fetch(request, env) {
    // Serve static assets from the build output
    return env.ASSETS.fetch(request);
  },
};
