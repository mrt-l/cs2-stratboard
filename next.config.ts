import type { NextConfig } from "next";
import securityHeaders from "./security-headers.json";

const staticExport = process.env.STRATBOARD_STATIC === "1";

const config: NextConfig = {
  output: staticExport ? "export" : undefined,
  poweredByHeader: false,
  // Static hosts set response headers themselves. The ZIP launcher uses the same policy.
  headers: staticExport ? undefined : () => [{
    source: "/:path*",
    headers: Object.entries(securityHeaders).map(([key, value]) => ({ key, value })),
  }],
  devIndicators: false,
  turbopack: { root: process.cwd() },
};

export default config;
