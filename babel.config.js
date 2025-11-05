module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        blocklist: null,
        allowlist: null,
        safe: false,
        allowUndefined: true,
        verbose: false,
      },
    ],
    'react-native-worklets/plugin',
    [
      'module-resolver',
      {
        alias: {
          '@/': './app/',
          '@/assets': './app/assets',
          '@/components': './app/components',
          '@/config': './app/config',
          '@/hooks': './app/hooks',
          '@/theme': './app/providers/theme',
          '@/navigation': './app/providers/navigation',
          '@/store': './app/providers/store',
          '@/screens': './app/screens',
          '@/stacks': './app/stacks',
          '@/styles': './app/styles',
          '@/utils': './app/utils'
        }
      }
    ],
  ],
};
