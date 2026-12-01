// The kit's one script entry, loaded by BaseLayout on every page.
import { initDisclosures } from './disclosure';
import { initIntro } from './intro';
import { initMenu } from './menu';
import { initMotion } from './motion';
import { initReveal } from './reveal';
import { initScrollspy } from './scrollspy';

initMotion();
initIntro();
initMenu();
initScrollspy();
initReveal();
initDisclosures();
