import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {bloquearCopia, copiaAutorizada} from './engine/protecao.ts';

if (copiaAutorizada()) {
  createRoot(document.getElementById('root')!).render(<App />);
} else {
  bloquearCopia();
}
