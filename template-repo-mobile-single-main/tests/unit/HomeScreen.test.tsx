import { Children, isValidElement } from 'react';
import type { ReactElement } from 'react';

import { HomeScreen } from '../../src/features/home/screens/HomeScreen';

jest.mock('@config/appConfig', () => ({
  getAppConfig: jest.fn(() => ({
    appName: 'Template Repo Mobile Single',
    environment: 'development',
    apiBaseUrl: 'https://api.example.com',
  })),
}));

describe('HomeScreen', () => {
  it('renders expected root and text content', () => {
    const element = HomeScreen();

    expect(isValidElement(element)).toBe(true);
    expect(element.props.testID).toBe('home-screen-root');

    const children = Children.toArray(element.props.children).filter(isValidElement);
    expect(children).toHaveLength(3);

    const title = children[0];
    const subtitle = children[1];
    const badge = children[2];

    expect(title).toBeDefined();
    expect(subtitle).toBeDefined();
    expect(badge).toBeDefined();

    const titleElement = title as ReactElement<{ testID?: string; children?: unknown }>;
    const subtitleElement = subtitle as ReactElement<{ children?: unknown }>;
    const badgeElement = badge as ReactElement<{ children?: unknown }>;

    expect(titleElement.props.testID).toBe('home-title');
    expect(titleElement.props.children).toBe('Template Repo Mobile Single');
    expect(subtitleElement.props.children).toBe('Single-root Expo boilerplate (TypeScript-first)');

    const badgeChildren = Children.toArray(badgeElement.props.children as ReactElement | ReactElement[]).filter(isValidElement);
    expect(badgeChildren).toHaveLength(1);
    const badgeText = badgeChildren[0] as ReactElement<{ children?: unknown }>;
    expect(badgeText.props.children).toEqual(['Environment: ', 'development']);
  });
});
