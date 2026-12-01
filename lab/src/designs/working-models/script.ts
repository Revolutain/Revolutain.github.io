// Working Models: start the two instruments. Everything else on the page is markup and CSS.
import { initEstimator } from './estimator';
import { initTree } from './tree';

const estimator = document.querySelector<HTMLElement>('[data-estimator]');
if (estimator) initEstimator(estimator);

const tree = document.querySelector<HTMLElement>('[data-tree]');
if (tree) initTree(tree);
