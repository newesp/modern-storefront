import { describe, it, expect } from 'vitest';
import { getOrderStatusBadge, getOrderStatusOptions } from './orderPresenter';

describe('orderPresenter', () => {
  describe('getOrderStatusBadge', () => {
    it('returns correct badge for pending', () => {
      const badge = getOrderStatusBadge('pending');
      expect(badge.props.color).toBe('yellow');
      expect(badge.props.children).toBe('Pending');
    });

    it('returns correct badge for processing', () => {
      const badge = getOrderStatusBadge('processing');
      expect(badge.props.color).toBe('blue');
      expect(badge.props.children).toBe('Processing');
    });

    it('returns correct badge for completed', () => {
      const badge = getOrderStatusBadge('completed');
      expect(badge.props.color).toBe('green');
      expect(badge.props.children).toBe('Completed');
    });

    it('returns correct badge for received', () => {
      const badge = getOrderStatusBadge('received');
      expect(badge.props.color).toBe('cyan');
      expect(badge.props.children).toBe('Received');
    });

    it('returns correct badge for cancelled', () => {
      const badge = getOrderStatusBadge('cancelled');
      expect(badge.props.color).toBe('red');
      expect(badge.props.children).toBe('Cancelled');
    });

    it('returns default gray badge for unknown status', () => {
      // @ts-ignore
      const badge = getOrderStatusBadge('unknown');
      expect(badge.props.color).toBe('gray');
      expect(badge.props.children).toBe('unknown');
    });
  });

  describe('getOrderStatusOptions', () => {
    it('returns array of select options', () => {
      const options = getOrderStatusOptions();
      expect(options).toEqual([
        { value: 'pending', label: 'Pending' },
        { value: 'processing', label: 'Processing' },
        { value: 'received', label: 'Received' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' }
      ]);
    });
  });
});
