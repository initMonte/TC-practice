import { signToken } from '../helper/auth.js';

const fakeUser = {
    id: 'du9sjnVPMMPHSwmLpdx9gylktCE2',
    fullName: 'Julia Developer',
    email: 'julian@appa.com',
    password: '123456',
    favoriteBook: {
      author: 'Sagan',
      title: 'Cosmos',
      published: 1980
    }
  };
const token = signToken(fakeUser);

console.log('Token:', token);