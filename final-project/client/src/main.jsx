import 'bootstrap/dist/css/bootstrap-utilities.min.css';
import './styles/tokens.css';
import './styles/globals.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

const root = createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
