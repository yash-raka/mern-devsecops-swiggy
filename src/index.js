import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Entry point: It's the very first JavaScript file that runs when your app starts.
// Loads Bootstrap & global CSS: It pulls in Bootstrap's ready-made styles (from node_modules) 
// and your own index.css so every page can use them.
// Mounts <App/> into public/index.html: Remember the empty <div id="root"></div> in index.html? 
// This line grabs that empty box and injects your entire Swiggy app (<App/>) inside it.
// React.StrictMode: A development-only safety check that warns you in the console if you write outdated or buggy React code.