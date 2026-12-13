import { render } from '@testing-library/react';

import { Badge } from './badge';
import type { BadgeVariantProps } from './badge';

describe('Badge', () => {
  it('renders contents properly', () => {
    const { asFragment } = render(<Badge>My Badge</Badge>);
    expect(asFragment()).toMatchSnapshot();
  });

  it('renders a span with data-slot and data-variant', () => {
    const { getByText } = render(<Badge>My Badge</Badge>);
    const badge = getByText('My Badge');
    expect(badge.tagName).toBe('SPAN');
    expect(badge).toHaveAttribute('data-slot', 'badge');
    expect(badge).toHaveAttribute('data-variant', 'default');
  });

  it('renders variants properly', () => {
    ['default', 'secondary', 'destructive', 'success', 'warning', 'info', 'outline', 'ghost', 'link'].forEach(
      (variant) => {
        const { asFragment, getByText, unmount } = render(
          <Badge variant={variant as BadgeVariantProps['variant']}>{variant}</Badge>,
        );
        expect(getByText(variant)).toHaveAttribute('data-variant', variant);
        expect(asFragment()).toMatchSnapshot();
        unmount();
      },
    );
  });

  it('appends custom className', () => {
    const { getByText } = render(<Badge className="my-extra-class">My Badge</Badge>);
    expect(getByText('My Badge')).toHaveClass('my-extra-class');
  });

  it('renders with render prop properly', () => {
    const { asFragment, getByText } = render(
      // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- the render prop element gets its label from children
      <Badge render={<a href="/test" />}>Child Link</Badge>,
    );
    const link = getByText('Child Link');
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/test');
    expect(link).toHaveAttribute('data-slot', 'badge');
    expect(asFragment()).toMatchSnapshot();
  });

  it('renders with an icon', () => {
    const { getByTestId } = render(
      <Badge>
        <svg data-testid="icon" data-icon="inline-start" />
        With Icon
      </Badge>,
    );
    expect(getByTestId('icon')).toBeInTheDocument();
  });
});
