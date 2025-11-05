import RootNavigationContainer from './core/Container';

import type { JSX } from 'react';
import type { RootNavigatorProps } from './types';

const RootNavigator = ({
  theme,
  children,
}: RootNavigatorProps): JSX.Element => (
  <RootNavigationContainer CATALOGMode={false} theme={theme}>
    {children}
  </RootNavigationContainer>
);

export * from './navigators';
export default RootNavigator;
