# PM2 配置文件
module.exports = {
  apps: [{
    name: 'chy-domain-platform',
    script: './server.js',
    instances: 'max', // 使用所有CPU核心
    exec_mode: 'cluster', // 集群模式
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      PRIMARY_DOMAIN: 'chy本尊.top',
      SECRET_KEY: process.env.SECRET_KEY || 'your-secret-key-here-change-in-production',
      TENCENT_SECRET_ID: process.env.TENCENT_SECRET_ID,
      TENCENT_SECRET_KEY: process.env.TENCENT_SECRET_KEY,
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_restarts: 5,
    min_uptime: '10s',
    max_memory_restart: '512M',
    node_args: '--max_old_space_size=512',
    autorestart: true,
    watch: false,
    ignore_watch: ['node_modules', 'logs', 'data'],
    exp_backoff_restart_delay: 100,
  }]
};