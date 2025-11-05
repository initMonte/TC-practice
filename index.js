/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// Initialize Firebase early
import './app/config/firebase';

AppRegistry.registerComponent(appName, () => App);
