// Local development only: /api goes to the API on this computer. Replace before deploying (step 5).
export default {
  transpilePackages: ["@fusio/ui"],
  rewrites: async () => [{ source: "/api/:path*", destination: "http://127.0.0.1:4000/:path*" }],
};
