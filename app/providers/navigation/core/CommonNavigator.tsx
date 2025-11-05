import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createStackNavigator } from '@react-navigation/stack';

const {
  Navigator: DrawerNavigator,
  Screen: DrawerScreen,
  Group: DrawerGroup,
} = createDrawerNavigator();
const { Navigator: StackNavigator, Screen: StackScreen } =
  createStackNavigator();
const {
  Navigator: NativeStackNavigator,
  Screen: NativeStackScreen,
  Group: NativeStackGroup,
} = createNativeStackNavigator();
const { Navigator: BottomTabNavigator, Screen: BottomTabScreen } =
  createBottomTabNavigator();

export {
  DrawerNavigator,
  DrawerScreen,
  DrawerGroup,
  StackNavigator,
  StackScreen,
  NativeStackNavigator,
  NativeStackScreen,
  NativeStackGroup,
  BottomTabNavigator,
  BottomTabScreen,
};
