export default async function handler(req, res) {
  const { default: app } = await import('../social-media-manager/server/index.js');
  return app(req, res);
}
