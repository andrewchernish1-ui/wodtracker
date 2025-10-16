module.exports = {
  apps: [{
    name: 'mywod-tracker',
    script: 'npm',
    args: 'start',
    cwd: '/var/www/mywod',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    max_memory_restart: '500M',
    error_file: '/var/www/mywod/logs/error.log',
    out_file: '/var/www/mywod/logs/out.log',
    time: true,
    autorestart: true,
    watch: false,
    max_restarts: 10,
    min_uptime: '10s'
  }]
}
