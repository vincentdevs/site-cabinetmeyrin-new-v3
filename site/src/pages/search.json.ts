import data from '../content/search.fr.json';
import { u } from '../lib/site';
export function GET() {
  return new Response(JSON.stringify((data as any[]).map((i) => ({ ...i, u: u(i.u) }))), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
