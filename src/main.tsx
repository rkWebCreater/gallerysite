// CSS @layer の優先順位を保証するため、スタイルは必ず最初に読み込む
import './styles/index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/** アプリのエントリポイント：#root に React アプリをマウントする */
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
