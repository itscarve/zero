// frontend/src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Importa i componenti necessari di Font Awesome
import { library } from '@fortawesome/fontawesome-svg-core';
import { 
  faLock, 
  faCommentAlt, 
  faUsers, 
  faCompass, 
  faUser,
  faPlus,
  faComment,
  faBullhorn
} from '@fortawesome/free-solid-svg-icons';

// Configurazione di Tailwind
import './tailwind.css';

// Aggiungi le icone alla libreria
library.add(
  faLock, 
  faCommentAlt, 
  faUsers, 
  faCompass, 
  faUser,
  faPlus,
  faComment,
  faBullhorn
);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();