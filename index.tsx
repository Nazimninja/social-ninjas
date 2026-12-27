import React from 'react';
import ReactDOM from 'react-dom/client';
import App, { ready } from './App';
import './index.css';
import { ThemeProvider } from './context/ThemeContext';

// Initialize Vercel Analytics

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
ready(window.location.pathname).then(() => root.render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
));