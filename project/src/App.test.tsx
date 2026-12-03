// @vitest-environment jsdom
import { afterEach, describe, it, expect } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import App from '@/App';

afterEach(cleanup);

function roomButton(name: string): HTMLElement {
  return screen.getByRole('button', { name: new RegExp(name) });
}

function result(): string | null {
  const badge = screen.queryByText(/^(Available|Unavailable)$/);
  return badge?.textContent ?? null;
}

describe('Room selection and availability refresh (F5)', () => {
  it('recalculates the result when switching to another room', () => {
    render(<App />);

    fireEvent.click(roomButton('A-101'));
    fireEvent.click(screen.getByRole('button', { name: /Check Availability/ }));
    expect(result()).toBe('Unavailable');

    fireEvent.click(roomButton('A-102'));
    expect(roomButton('A-102').getAttribute('aria-pressed')).toBe('true');
    expect(result()).toBe('Available');
    expect(screen.getByText(/A-102 is free for/)).toBeTruthy();
  });

  it('clears the result when the time is changed', () => {
    render(<App />);

    fireEvent.click(roomButton('A-102'));
    fireEvent.click(screen.getByRole('button', { name: /Check Availability/ }));
    expect(result()).toBe('Available');

    fireEvent.change(screen.getByLabelText('Start Time'), { target: { value: '13:00' } });
    expect(result()).toBeNull();
  });

  it('does not show a result before the check button is pressed', () => {
    render(<App />);

    fireEvent.click(roomButton('A-102'));
    fireEvent.click(roomButton('C-301'));
    expect(result()).toBeNull();
  });

  it('hides blocked rooms from the room list', () => {
    render(<App />);
    expect(screen.queryByRole('button', { name: /B-201/ })).toBeNull();
  });
});
