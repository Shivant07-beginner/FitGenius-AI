
import { Link } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { type ComponentProps } from 'react';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & {
  href: string;
};

export function ExternalLink({ href, ...rest }: Props) {
  return (
    <Link
      href={href as ComponentProps<typeof Link>['href']}
      target="_blank"
      {...rest}
      onPress={(event) => {
        event.preventDefault();
        openBrowserAsync(href);
      }}
    />
  );
}
