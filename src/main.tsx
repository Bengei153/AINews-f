/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './styles/experience.css';
import './styles/benchmarks.css';
import './styles/studio.css';
import './styles/ux-refresh.css';
import './styles/glass.css';
import './styles/header.css';
import './styles/tailwind-scoped.css';
import './styles/bklit.css';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to. Expected an element with id='root' in index.html.");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
