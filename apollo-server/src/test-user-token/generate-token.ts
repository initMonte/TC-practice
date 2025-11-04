import { signToken } from '../helper/auth.js';

const fakeUser = {
    fullName: 'Julia Developer',
    email: 'julia@appa.com',
    password: '123456',
    favoriteBook: {
      author: 'Sagan',
      title: 'Cosmos',
      published: 1980
    }
  };
const token = signToken(fakeUser);

console.log('Token:', token);