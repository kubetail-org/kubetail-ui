import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpRightIcon, BadgeCheckIcon, CircleAlertIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react';

import { Badge, type BadgeVariantProps } from '@/elements/badge';

const meta = {
  title: 'Elements/Badge',
  tags: ['autodocs'],
  component: Badge,
  parameters: {
    docs: {
      description: {
        component: `
A small label for statuses and counts, such as a pod's phase or a container's state.

Pass \`render\` to draw the badge as another element, such as a link:

\`\`\`tsx
<Badge render={<a href="/pods" />}>Pods</Badge>
\`\`\`

Mark an icon with \`data-icon="inline-start"\` or \`data-icon="inline-end"\` to tighten the padding on that side.
        `,
      },
    },
  },
  args: {
    children: 'Badge',
  },
  argTypes: {
    children: { control: 'text' },
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'destructive', 'success', 'warning', 'info', 'outline', 'ghost', 'link'],
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: 'secondary' },
};

export const Destructive: Story = {
  args: { variant: 'destructive' },
};

export const Success: Story = {
  args: { variant: 'success' },
};

export const Warning: Story = {
  args: { variant: 'warning' },
};

export const Info: Story = {
  args: { variant: 'info' },
};

export const Outline: Story = {
  args: { variant: 'outline' },
};

export const Ghost: Story = {
  args: { variant: 'ghost' },
};

export const Link: Story = {
  args: { variant: 'link' },
};

const variants: NonNullable<BadgeVariantProps['variant']>[] = [
  'default',
  'secondary',
  'destructive',
  'success',
  'warning',
  'info',
  'outline',
  'ghost',
  'link',
];

export function AllVariants() {
  return (
    <div className="flex flex-wrap gap-2">
      {variants.map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  );
}

export function WithIcon() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="secondary">
        <BadgeCheckIcon data-icon="inline-start" />
        Running
      </Badge>
      <Badge variant="success">
        <BadgeCheckIcon data-icon="inline-start" />
        Healthy
      </Badge>
      <Badge variant="warning">
        <TriangleAlertIcon data-icon="inline-start" />
        Pending
      </Badge>
      <Badge variant="destructive">
        <CircleAlertIcon data-icon="inline-start" />
        CrashLoopBackOff
      </Badge>
      <Badge variant="info">
        <InfoIcon data-icon="inline-start" />
        Update available
      </Badge>
    </div>
  );
}

export function AsLink() {
  return (
    // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- the render prop element gets its label from children
    <Badge render={<a href="#pods" />}>
      Pods
      <ArrowUpRightIcon data-icon="inline-end" />
    </Badge>
  );
}

export function Counts() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge className="min-w-5 px-1 tabular-nums">8</Badge>
      <Badge variant="destructive" className="min-w-5 px-1 tabular-nums">
        99
      </Badge>
      <Badge variant="outline" className="min-w-5 px-1 tabular-nums">
        20+
      </Badge>
    </div>
  );
}
