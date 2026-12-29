// Passes requests for decoy addresses to the honeypot. Does nothing until DECOY_URL and DECOY_SECRET are set
// for the site (docs/decoys.md).
import { forwardDecoy } from '../../src/lib/decoyForward.ts';

declare const Netlify: { env: { get(name: string): string | undefined } };

export default async (req: Request, context: { ip: string; next(): Promise<Response> }) => {
  const url = Netlify.env.get('DECOY_URL');
  const secret = Netlify.env.get('DECOY_SECRET');
  if (!url || !secret) return context.next();
  return (await forwardDecoy(req, { url, secret, ip: context.ip })) ?? context.next();
};

// Written out here so Netlify can read it; tests/decoy-forward.test.mts keeps it equal to DECOY_PATHS.
export const config = {
  path: [
    '/wp-login.php', '/wp-admin', '/wp-admin/', '/administrator', '/administrator/',
    '/.env', '/.env.local', '/.env.production', '/.git/config', '/config.json', '/.aws/credentials', '/backup.sql',
    '/graphql', '/api/v1/admin/*', '/api/internal/*',
    '/export/users.csv', '/users.json', '/backup', '/backup/*', '/backup.zip', '/site-backup.zip',
    '/if-your-device-was-used',
  ],
  onError: 'bypass',
};
