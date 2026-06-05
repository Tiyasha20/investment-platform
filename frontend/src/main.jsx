import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<div className="page-loader">Loading</div>}>
          <App />
        </Suspense>
        <Toaster position="top-right" toastOptions={{ className: 'toast' }} />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
