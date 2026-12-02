import { djangoMediaBase, isLoopbackHttp } from "./src/lib/django-config.mjs";

const media = djangoMediaBase();

/** @type {import("next").NextConfig} */
const config = {
  agentRules: false,
  images: {
    remotePatterns: media && !isLoopbackHttp(media)
      ? [{
          protocol: "https",
          hostname: media.hostname,
          port: media.port,
          pathname: `${media.pathname}**`,
          search: "",
        }]
      : [],
    maximumRedirects: 0,
  },
};

export default config;
