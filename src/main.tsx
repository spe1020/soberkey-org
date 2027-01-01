import { createRoot } from 'react-dom/client';
import './index.css';
import { GuestApp } from './guest/GuestApp';

createRoot(document.getElementById('root')!).render(<GuestApp />);
