module.exports = {
  apps: [
    {
      name: 'tritikdb',
      cwd: __dirname,
      script: './server.mjs',
      env: {
        NODE_ENV: 'production',
        PORT: 3710,
      },
    },
  ],
};
