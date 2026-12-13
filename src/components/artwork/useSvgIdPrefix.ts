import { useId } from 'react';

export function useSvgIdPrefix(prefix: string): string {
  const rawId = useId();
  return `${prefix}-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}
