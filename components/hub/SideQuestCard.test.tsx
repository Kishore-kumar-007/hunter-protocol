import { fireEvent, render, screen } from '@testing-library/react-native';
import { SideQuestCard } from '@/components/hub/SideQuestCard';
import type { ContractRow } from '@/db/schema';

const walk: ContractRow = {
  id: 'walk',
  date: '2026-12-04',
  type: 'movement',
  title: 'Take a walk',
  target: '10 minutes at an easy pace',
  targetSeconds: 600,
  elapsedMs: 0,
  startedAt: null,
  completedAt: null,
  merit: 10,
};

it('requires confirmation before manual completion', async () => {
  const onAction = jest.fn();
  await render(<SideQuestCard contracts={[walk]} now={0} onAction={onAction} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Mark complete' }));
  expect(onAction).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
  expect(onAction).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Mark complete' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Confirm completion' }));
  expect(onAction).toHaveBeenCalledWith('walk', 'complete');
});

it('shows persisted timer progress and lets the user stop it', async () => {
  const onAction = jest.fn();
  await render(
    <SideQuestCard contracts={[{ ...walk, startedAt: 1000 }]} now={2000} onAction={onAction} />,
  );
  expect(screen.getByText('0:01 / 10:00')).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Stop timer' }));
  expect(onAction).toHaveBeenCalledWith('walk', 'stop');
});
