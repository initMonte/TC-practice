/**
 * Hook to access the navigation prop of the parent screen anywhere.
 * @hook useNavigation
 *
 * @abstraction of useNavigation from @react-navigation/native
 * @returns Navigation prop of the parent screen.
 */

import {
  createNavigationContainerRef,
  useNavigation as rnavigation,
} from '@react-navigation/native';

export type RootStackParamList = {
  [key: string]: object | undefined;
};

export const navigationRef = createNavigationContainerRef<RootStackParamList>();
const useNavigation = () => {
  const { goBack } = rnavigation();
  // NOTE: push, pop, popToTop, replace, reset, etc.
  const navigate = (name: string, params?: object) => {
    console.log(`Navigating to ${name} with params:`, params);
    if (navigationRef.isReady()) {
      navigationRef.navigate(name, params);
    }
  };

  return { navigate, goBack };
};

export default useNavigation;
