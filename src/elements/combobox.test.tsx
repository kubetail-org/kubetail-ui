import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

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
} from './combobox';

const namespaces = ['default', 'kube-system', 'kube-public', 'monitoring'];

function BasicCombobox({
  onValueChange,
  disabledItem,
}: {
  onValueChange?: (value: string | null) => void;
  disabledItem?: string;
}) {
  return (
    <Combobox items={namespaces} onValueChange={onValueChange}>
      <ComboboxInput placeholder="Select a namespace" />
      <ComboboxContent>
        <ComboboxEmpty>No namespaces found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item} disabled={item === disabledItem}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function typeInto(input: HTMLElement, value: string) {
  act(() => {
    input.focus();
  });
  fireEvent.input(input, { target: { value }, inputType: 'insertText' });
}

describe('Combobox', () => {
  it('renders properly', () => {
    const { asFragment } = render(<BasicCombobox />);
    expect(asFragment()).toMatchSnapshot();
  });

  it('renders the input inside an input group with a trigger', () => {
    const { container } = render(<BasicCombobox />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('placeholder', 'Select a namespace');
    expect(container.querySelector('[data-slot="input-group"]')).toContainElement(input);
    expect(container.querySelector('[data-slot="input-group-button"]')).toBeInTheDocument();
  });

  it('hides the trigger and shows a clear button on request', () => {
    const { container } = render(
      <Combobox items={namespaces} defaultValue="default">
        <ComboboxInput showTrigger={false} showClear />
      </Combobox>,
    );
    expect(container.querySelector('[data-slot="input-group-button"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="combobox-clear"]')).toBeInTheDocument();
  });

  it('disables the input and trigger', () => {
    const { container } = render(
      <Combobox items={namespaces}>
        <ComboboxInput disabled />
      </Combobox>,
    );
    expect(screen.getByRole('combobox')).toBeDisabled();
    expect(container.querySelector('[data-slot="input-group-button"]')).toBeDisabled();
  });

  it('opens and lists every item', () => {
    render(<BasicCombobox />);
    typeInto(screen.getByRole('combobox'), '');
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });

    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('option')).toHaveLength(namespaces.length);
  });

  it('filters the items by the typed text', () => {
    render(<BasicCombobox />);
    typeInto(screen.getByRole('combobox'), 'kube');

    const options = screen.getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual(['kube-system', 'kube-public']);
  });

  it('shows the empty state when nothing matches', async () => {
    render(<BasicCombobox />);
    typeInto(screen.getByRole('combobox'), 'nothing-matches');

    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(await screen.findByText('No namespaces found.')).toHaveAttribute('data-slot', 'combobox-empty');
    expect(screen.getByRole('status')).toHaveTextContent('No namespaces found.');
    expect(document.querySelector('[data-slot="combobox-content"]')).toHaveAttribute('data-empty');
  });

  it('keeps the empty element mounted but childless while items match', () => {
    render(<BasicCombobox />);
    typeInto(screen.getByRole('combobox'), 'kube');

    const empty = document.querySelector('[data-slot="combobox-empty"]');
    expect(empty).toBeInTheDocument();
    expect(empty).toBeEmptyDOMElement();
  });

  it('selects the highlighted item with the keyboard', () => {
    const onValueChange = vi.fn();
    render(<BasicCombobox onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox');
    typeInto(input, 'kube');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onValueChange).toHaveBeenLastCalledWith('kube-public', expect.anything());
    expect(input).toHaveValue('kube-public');
  });

  it('does not select a disabled item', () => {
    const onValueChange = vi.fn();
    render(<BasicCombobox onValueChange={onValueChange} disabledItem="kube-system" />);
    const input = screen.getByRole('combobox');
    typeInto(input, 'kube');

    const disabled = screen.getByRole('option', { name: 'kube-system' });
    expect(disabled).toHaveAttribute('aria-disabled', 'true');
    expect(disabled).toHaveAttribute('data-disabled');

    // Base UI still highlights a disabled item, but Enter and clicks don't select it.
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.click(disabled);
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onValueChange).toHaveBeenLastCalledWith('kube-public', expect.anything());
  });

  it('closes on Escape', () => {
    render(<BasicCombobox />);
    const input = screen.getByRole('combobox');
    typeInto(input, 'kube');
    expect(input).toHaveAttribute('aria-expanded', 'true');

    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('sets data-slot on the popup parts', () => {
    render(
      <Combobox items={[{ value: 'ns', items: namespaces }]} defaultOpen>
        <ComboboxInput />
        <ComboboxContent>
          <ComboboxEmpty>Empty</ComboboxEmpty>
          <ComboboxList>
            {(group: { value: string; items: string[] }) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxLabel>Namespaces</ComboboxLabel>
                <ComboboxCollection>
                  {(item: string) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
                <ComboboxSeparator />
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    for (const slot of [
      'combobox-content',
      'combobox-empty',
      'combobox-list',
      'combobox-group',
      'combobox-label',
      'combobox-item',
      'combobox-separator',
    ]) {
      expect(document.querySelector(`[data-slot="${slot}"]`)).toBeInTheDocument();
    }
  });
});

describe('ComboboxValue', () => {
  it('renders the selected value', () => {
    render(
      <Combobox items={namespaces} defaultValue="monitoring">
        <span data-testid="value">
          <ComboboxValue />
        </span>
      </Combobox>,
    );
    expect(screen.getByTestId('value')).toHaveTextContent('monitoring');
  });
});

describe('ComboboxChips', () => {
  function ChipsCombobox() {
    const anchor = useComboboxAnchor();
    return (
      <Combobox items={namespaces} multiple defaultValue={['default', 'monitoring']}>
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(values: string[]) =>
              values.map((value) => (
                <ComboboxChip key={value} aria-label={value}>
                  {value}
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput placeholder="Add namespace" />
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

  it('renders a chip with a remove button for each selected value', () => {
    const { container } = render(<ChipsCombobox />);
    const chips = container.querySelectorAll('[data-slot="combobox-chip"]');
    expect(Array.from(chips).map((c) => c.textContent)).toEqual(['default', 'monitoring']);
    expect(container.querySelectorAll('[data-slot="combobox-chip-remove"]')).toHaveLength(2);
    expect(container.querySelector('[data-slot="combobox-chip-input"]')).toHaveAttribute(
      'placeholder',
      'Add namespace',
    );
  });

  it('removes a value when its chip remove button is clicked', () => {
    const { container } = render(<ChipsCombobox />);
    const remove = container.querySelectorAll('[data-slot="combobox-chip-remove"]')[0];
    fireEvent.click(remove);
    const chips = container.querySelectorAll('[data-slot="combobox-chip"]');
    expect(Array.from(chips).map((c) => c.textContent)).toEqual(['monitoring']);
  });

  it('adds a value selected with the keyboard', () => {
    const { container } = render(<ChipsCombobox />);
    const input = container.querySelector('[data-slot="combobox-chip-input"]') as HTMLElement;
    typeInto(input, 'kube-sys');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    const chips = container.querySelectorAll('[data-slot="combobox-chip"]');
    expect(Array.from(chips).map((c) => c.textContent)).toEqual(['default', 'monitoring', 'kube-system']);
  });

  it('marks the popup as anchored to the chips', () => {
    render(<ChipsCombobox />);
    typeInto(document.querySelector('[data-slot="combobox-chip-input"]') as HTMLElement, 'kube');
    expect(document.querySelector('[data-slot="combobox-content"]')).toHaveAttribute('data-chips', 'true');
  });
});
