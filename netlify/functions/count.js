import { getStore } from '@netlify/blobs';
import { handle } from '../lib/count-core.js';

export default (req) => handle(req, getStore({ name: 'funnel-counts', consistency: 'strong' }));
export const config = { path: '/count' };
