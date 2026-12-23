const pm2 = {
  apps: [
    {
      name: "rk-arvin-movers",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      // Single fork preserves in-process locks and rate limits across JSON files in DATA_DIR.
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "512M",
      env: { NODE_ENV: "production" },
    },
  ],
};

export default pm2;
