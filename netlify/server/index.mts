import type { Config } from '@netlify/server';
import app from '../../archconnect-backend/app.js';

export default app;

export const config: Config = {
  path: ['/api', '/api/*']
};
