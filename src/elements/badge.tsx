import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
        secondary: 'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
        destructive:
          'border-(--destructive-border) bg-(--destructive-fill) text-destructive focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 not-dark:[a]:hover:underline dark:[a]:hover:bg-(--destructive-fill-hover)',
        success:
          'border-(--success-border) bg-(--success-fill) text-success focus-visible:ring-success/20 dark:focus-visible:ring-success/40 not-dark:[a]:hover:underline dark:[a]:hover:bg-(--success-fill-hover)',
        warning:
          'border-(--warning-border) bg-(--warning-fill) text-warning focus-visible:ring-warning/20 dark:focus-visible:ring-warning/40 not-dark:[a]:hover:underline dark:[a]:hover:bg-(--warning-fill-hover)',
        info: 'border-(--info-border) bg-(--info-fill) text-info focus-visible:ring-info/20 dark:focus-visible:ring-info/40 not-dark:[a]:hover:underline dark:[a]:hover:bg-(--info-fill-hover)',
        outline: 'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
        ghost: 'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
        link: 'text-primary underline-offset-4 hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

type BadgeVariantProps = VariantProps<typeof badgeVariants>;

function Badge({
  className,
  variant = 'default',
  render,
  ...props
}: useRender.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: 'badge',
      variant,
    },
  });
}

export { Badge, badgeVariants };
export type { BadgeVariantProps };
