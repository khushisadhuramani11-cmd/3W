const required = ['MONGODB_URI', 'JWT_SECRET'];

function validateEnv() {
  const required = process.env.NODE_ENV === 'production'
    ? ['MONGODB_URI', 'JWT_SECRET']
    : ['JWT_SECRET'];
  const missing = required.filter((key) => !process.env[key]);
  if (process.env.NODE_ENV !== 'test' && missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

module.exports = { validateEnv };
