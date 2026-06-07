import ReactDOM from 'react-dom/client';
import { Root } from './Root';
import './index.css';

// NOTE: React.StrictMode is intentionally NOT used. In dev it double-mounts every component,
// which makes the <Canvas> create → dispose → re-create its WebGL context on each mount. Combined
// with HMR churn that quickly exhausts the browser's WebGL context budget and triggers
// "Web page caused context loss and was blocked". One Canvas = one context is what we want.
ReactDOM.createRoot(document.getElementById('root')!).render(<Root />);
