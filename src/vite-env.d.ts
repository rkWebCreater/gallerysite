/// <reference types="vite/client" />

import 'react';

declare module 'react' {
  interface VideoHTMLAttributes<T> {
    loading?: 'lazy' | 'eager';
  }
}
