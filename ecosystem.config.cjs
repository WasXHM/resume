module.exports = {
  apps: [{
    name: 'resume-visit',
    script: 'index.mjs',
    node_args: '--env-file=.env',
    cwd: '/Users/xhm/Documents/WasGitHub/resume/server',
    exec_mode: 'fork',          // ESM + env-file 用 fork 更稳
    instances: 1,
    autorestart: true,
    max_memory_restart: '500M',
    env: {
      NODE_ENV: 'production'
    }
  }]
}