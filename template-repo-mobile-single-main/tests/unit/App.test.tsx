import { Children, isValidElement } from 'react';
import App from '../../src/bootstrap/App';
import { PakiParkCustomerHomeScreen } from '../../src/features/customer/screens/PakiParkCustomerHomeScreen';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-image-picker', () => ({
  MediaTypeOptions: { Images: 'Images' },
  requestMediaLibraryPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: true, assets: [] })),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: ({ name }: { name: string }) => {
    const { Text } = require('react-native');
    return <Text>{name}</Text>;
  },
  MaterialIcons: ({ name }: { name: string }) => {
    const { Text } = require('react-native');
    return <Text>{name}</Text>;
  },
  MaterialCommunityIcons: ({ name }: { name: string }) => {
    const { Text } = require('react-native');
    return <Text>{name}</Text>;
  },
}));

describe('App', () => {
  it('renders a status bar and customer home screen', () => {
    const element = App();

    expect(isValidElement(element)).toBe(true);

    const children = Children.toArray(element.props.children).filter(isValidElement);
    expect(children).toHaveLength(2);

    const home = children[1]!;
    expect(home).toBeDefined();
    expect(home.type).toBe(PakiParkCustomerHomeScreen);
  });
});
