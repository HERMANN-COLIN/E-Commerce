import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret'; // fallback if not in .env

// 🔹 Generate a JWT token for a user
export function generateToken(user) {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email || user.username // Fallback si pas d'email
    },
    JWT_SECRET,
    { expiresIn: '7d' } // Augmenté à 7 jours
  );
}
// 🔹 Verify a JWT token
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    throw new Error('Token invalide ou expiré');
  }
}
// 🔹 Middleware for protected routes

export async function authenticate(request, reply) {
  try {
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      return reply.code(401).send({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1]; // Bearer <token>
    if (!token) {
      return reply.code(401).send({ error: 'Invalid token format' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    // 🔹 attach user to request for later use
    request.user = { id: decoded.id, email: decoded.email };

    console.log('Authenticated user:', decoded);
  } catch (err) {
    return reply.code(401).send({ error: 'Unauthorized: ' + err.message });
  }
}
