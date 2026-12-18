import { defineConfig } from 'orval';

export default defineConfig({
  transport: {
    input: '../backend/schema.yaml',
    output: {
      target: './src/app/api/orval/api.ts',
      client: 'angular',
      mode: 'tags',
      formatter: 'prettier',
      schemas: {
        path: './src/app/api/orval/models.ts',
        mode: 'single',
      },
    },
  },
});
