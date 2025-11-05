import { flattenArray } from '@/utils/_flatten';
import {
  NativeStackNavigator,
  NativeStackScreen,
} from '@/navigation/core/CommonNavigator';

import type { JSX } from 'react';

interface NativeStackNavigatorProps {
  screens: Array<typeof NativeStackScreen.arguments>;
  screenOptions?: (typeof NativeStackNavigator.arguments)[0]['screenOptions'];
  initialRouteName?: string;
}

export default ({
  screens,
  initialRouteName,
  screenOptions = { headerShown: false },
}: NativeStackNavigatorProps): JSX.Element => {
  return (
    <NativeStackNavigator
      initialRouteName={initialRouteName || screens[0]?.name}
      screenOptions={screenOptions}
    >
      {flattenArray(screens).map(
        ({ options: { title, ...options }, ...screen }, index: number) => (
          <NativeStackScreen key={index} {...screen} />
        ),
      )}
    </NativeStackNavigator>
  );
};
