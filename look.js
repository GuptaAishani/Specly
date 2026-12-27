// Puts the moving sky at the top of a page. The page names its colours with <body data-sky="…">.
import {pageSky} from './sky.js';
const n=document.body.dataset.sky;if(n)pageSky(n);
