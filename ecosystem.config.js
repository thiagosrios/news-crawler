module.exports = {
    apps: [
      {
        name: 'Crawler',
        script: './src/index.js',
        node_args: '-r esm --experimental-modules',
        cron_restart: "*/15 * * * *",
      },
    ],
  };
  