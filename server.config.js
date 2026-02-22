module.exports = {
  apps: [
    {
      name: 'tritikdb',
      cwd: __dirname,
      script: 'npx',
      interpreter: 'none',
      args: 'serve -s build -l 3710',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
