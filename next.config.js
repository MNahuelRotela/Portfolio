/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(process.env.PORTFOLIO_LOCAL_BUILD === "1" ? {
    experimental: { webpackBuildWorker: false, workerThreads: true, cpus: 1 },
  } : {}),
};

module.exports = nextConfig;
