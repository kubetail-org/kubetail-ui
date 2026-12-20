import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '@/elements/button';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxValue,
  useComboboxAnchor,
} from '@/elements/combobox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/elements/dialog';
import { Label } from '@/elements/label';

const meta = {
  title: 'Elements/Combobox',
  tags: ['autodocs'],
  component: Combobox,
  parameters: {
    docs: {
      description: {
        component: `
An input that filters a list of options as the user types, for picking one or more values from a long list.

Pass the options to \`Combobox\` as \`items\` and render each one from \`ComboboxList\`'s child function; Base UI filters them.

**Peer Dependencies**

- lucide-react
        `,
      },
    },
  },
} satisfies Meta<typeof Combobox>;

export default meta;

type Story = StoryObj<typeof meta>;

const namespaces = [
  'default',
  'kube-node-lease',
  'kube-public',
  'kube-system',
  'kubetail-system',
  'cert-manager',
  'ingress-nginx',
  'monitoring',
  'logging',
  'argocd',
];

const workloadGroups = [
  { value: 'Deployments', items: ['api-gateway', 'auth-service', 'web-frontend'] },
  { value: 'StatefulSets', items: ['postgres', 'redis', 'kafka'] },
  { value: 'DaemonSets', items: ['fluent-bit', 'node-exporter'] },
];

export const Demo = {
  render: () => (
    <Combobox items={namespaces}>
      <ComboboxInput placeholder="Select a namespace" className="w-64" />
      <ComboboxContent>
        <ComboboxEmpty>No namespaces found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
} satisfies Story;

export const WithClear = {
  render: () => (
    <Combobox items={namespaces} defaultValue="kube-system">
      <ComboboxInput placeholder="Select a namespace" className="w-64" showClear />
      <ComboboxContent>
        <ComboboxEmpty>No namespaces found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
} satisfies Story;

export const Groups = {
  render: () => (
    <Combobox items={workloadGroups}>
      <ComboboxInput placeholder="Select a workload" className="w-64" />
      <ComboboxContent>
        <ComboboxEmpty>No workloads found.</ComboboxEmpty>
        <ComboboxList>
          {(group: (typeof workloadGroups)[number], index: number) => (
            <ComboboxGroup key={group.value} items={group.items}>
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
              {index < workloadGroups.length - 1 && <ComboboxSeparator />}
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
} satisfies Story;

export const Empty = {
  render: () => (
    <Combobox items={namespaces} defaultInputValue="does-not-exist">
      <ComboboxInput placeholder="Select a namespace" className="w-64" />
      <ComboboxContent>
        <ComboboxEmpty>No namespaces found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
} satisfies Story;

function MultipleDemo() {
  const anchor = useComboboxAnchor();

  return (
    <Combobox items={namespaces} multiple defaultValue={['default', 'kube-system']}>
      <ComboboxChips ref={anchor} className="w-80">
        <ComboboxValue>
          {(values: string[]) => (
            <>
              {values.map((value) => (
                <ComboboxChip key={value}>{value}</ComboboxChip>
              ))}
              <ComboboxChipsInput placeholder={values.length > 0 ? '' : 'Add namespaces'} />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No namespaces found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export const Multiple = {
  render: () => <MultipleDemo />,
} satisfies Story;

export const DisabledItems = {
  render: () => (
    <Combobox items={namespaces}>
      <ComboboxInput placeholder="Select a namespace" className="w-64" />
      <ComboboxContent>
        <ComboboxEmpty>No namespaces found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item} disabled={item.startsWith('kube-')}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
} satisfies Story;

export const Disabled = {
  render: () => (
    <Combobox items={namespaces} disabled>
      <ComboboxInput placeholder="Select a namespace" className="w-64" disabled />
      <ComboboxContent>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
} satisfies Story;

export const InsideDialog = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select a namespace</DialogTitle>
          <DialogDescription>The popup opens above the dialog.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="dialog-namespace">Namespace</Label>
          <Combobox items={namespaces}>
            <ComboboxInput id="dialog-namespace" placeholder="Select a namespace" />
            <ComboboxContent>
              <ComboboxEmpty>No namespaces found.</ComboboxEmpty>
              <ComboboxList>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>
      </DialogContent>
    </Dialog>
  ),
} satisfies Story;
