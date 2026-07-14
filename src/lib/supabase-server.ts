import { createServerClient } from '@supabase/ssr';

export function createClient(request: Request) {
	return createServerClient(
		import.meta.env.VITE_SUPABASE_URL!,
		import.meta.env.VITE_SUPABASE_ANON_KEY!,
		{
			cookies: {
				get(name: string) {
					return request.headers.get(name);
				},
			},
		},
	);
}
