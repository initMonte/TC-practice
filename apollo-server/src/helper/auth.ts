import jwt from 'jsonwebtoken';

const SECRET_KEY = 'appasecret';




export const signToken = (payload): string => {
  return jwt.sign(payload, SECRET_KEY, { expiresIn: '10h' });
};


export const verifyToken = (token: string) => {
  
  try {
    return jwt.verify(token, SECRET_KEY) ;
  } catch {
    return null;
  }
};
