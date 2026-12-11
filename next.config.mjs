import { IMAGE_HOST_SUFFIXES } from "./src/lib/url-policy.mjs";

const isDev = process.env.NODE_ENV !== "production";

// react refresh needs eval and a websocket in dev; production gets the strict version
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self'${isDev ? " 'unsafe-eval'" : ""}`,
  // react renders style attributes (progress bars, chart heights), which require 'unsafe-inline'
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: ${IMAGE_HOST_SUFFIXES.map((host) => `https://*.${host}`).join(" ")}`,
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws://127.0.0.1:* ws://localhost:*" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  // the legacy xss auditor could be abused to leak data; owasp recommends turning it off
  { key: "X-XSS-Protection", value: "0" },
  ...(isDev
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // the app never uses next/image, so the /_next/image optimizer is pure attack surface
  images: { unoptimized: true },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
