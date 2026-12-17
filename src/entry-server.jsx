import { renderToString } from 'react-dom/server';
import App from './App';

export function renderPage(pathname) {
  return renderToString(<App pathname={pathname} />);
}
