module.exports = {
  apps: [
    {
      name: "XLR Bot",
      script: "./index.js",
      cwd: "./",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production"
      },
      error_file: "./logs/main-bot-error.log",
      out_file: "./logs/main-bot-output.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,
      // Auto-restart on crash
      autorestart: true,
      max_memory_restart: "500M",
      watch: false,
      ignore_watch: ["node_modules", "data", "logs"],
      max_restarts: 15,
      min_uptime: "10s",
      max_failures: 10,
      // Graceful shutdown
      listen_timeout: 5000,
      kill_timeout: 5000,
      // Better error handling
      exp_backoff_restart_delay: 100,
      // PM2 will restart after crash with exponential backoff
      instances: 1,
      merge_logs: true,
      // Restart strategy
      restart_delay: 4000,
      // Keep alive
      keep_alive: true
    },
    {
      name: "Security Bot",
      script: "./index.js",
      cwd: "./security-bot/",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production"
      },
      error_file: "./logs/security-bot-error.log",
      out_file: "./logs/security-bot-output.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,
      // Auto-restart on crash
      autorestart: true,
      max_memory_restart: "500M",
      watch: false,
      ignore_watch: ["node_modules", "data", "logs"],
      max_restarts: 15,
      min_uptime: "10s",
      max_failures: 10,
      // Graceful shutdown
      listen_timeout: 5000,
      kill_timeout: 5000,
      // Better error handling
      exp_backoff_restart_delay: 100,
      // PM2 will restart after crash with exponential backoff
      instances: 1,
      merge_logs: true,
      // Restart strategy
      restart_delay: 4000,
      // Keep alive
      keep_alive: true
    }
  ]
};
