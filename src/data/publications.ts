import bib from './publications.bib?raw';
import { parsePublications } from '../lib/bibtex';

export const publications = parsePublications(bib);
