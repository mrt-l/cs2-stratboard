import type { NextConfig } from "next";

const config: NextConfig = {
  output: process.env.STRATBOARD_STATIC === "1" ? "export" : undefined,
  devIndicators: false,
  turbopack: { root: process.cwd() },
};

export default config;
