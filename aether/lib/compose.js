// /bsky/lib/feedgen.js imports this accessor from the app's composer.
import { auth as session } from '../sky.js';
export const auth = () => session;
