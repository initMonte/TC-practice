import { signToken } from '../helper/auth.js';

const fakeUser = {
  fullName: 'Julia Developer',
  email: 'julian@appa.com',
  password: '1234',
  favoriteBook: {
    author: 'Sagan',
    title: 'Cosmos',
    published: 1980,
  },
};
const token = signToken(fakeUser);

console.log('Token:', token);
