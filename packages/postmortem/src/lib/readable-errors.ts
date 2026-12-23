import { config } from 'zod/mini';
import en from 'zod/v4/locales/en.js';

/**
 * What a schema has against a file, in words. For the scripts and the tests:
 * the game has no use for the words, and they are a part of zod it would load
 */
config(en());
