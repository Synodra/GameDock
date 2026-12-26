import '@fontsource-variable/inter';
import './style.css';
import { renderNav } from './components/nav';
import { startRouter } from './router';

const nav = document.getElementById('nav');
const view = document.getElementById('view');
if (!nav || !view) throw new Error('Missing shell mount points (#nav, #view)');

renderNav(nav);
startRouter(view);