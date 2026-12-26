export type StatusVariant = 'success' | 'warning' | 'info' | 'neutral' | 'error';

export const STATUS_VARIANTS: Record<string, StatusVariant> = {
  ACTIVE: 'success',
  APPROVED: 'success',

  OPEN: 'warning',
  PENDING: 'warning',
  AWAITING_FLEET_ENTRY: 'warning',

  IN_PROGRESS: 'info',

  CLOSED: 'neutral',
  INACTIVE: 'neutral',
  CANCELLED: 'neutral',

  ENTRY_REJECTED: 'error',
  REJECTED: 'error',
  OUT_OF_SERVICE: 'error',
};
