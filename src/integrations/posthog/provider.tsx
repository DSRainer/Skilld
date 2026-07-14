import { useRouter } from "@tanstack/react-router";
import posthog from "posthog-js";
import { PostHogProvider } from "posthog-js/react";
import { useEffect } from "react";

if (typeof window !== "undefined") {
	posthog.init(import.meta.env.VITE_PUBLIC_POSTHOG_KEY, {
		api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
		capture_pageview: false,
	});
}

function PostHogPageView() {
	const router = useRouter();

	useEffect(() => {
		return router.subscribe("onResolved", () => {
			posthog.capture("$pageview");
		});
	}, [router]);

	return null;
}

export function PHProvider({ children }: { children: React.ReactNode }) {
	return (
		<PostHogProvider client={posthog}>
			<PostHogPageView />
			{children}
		</PostHogProvider>
	);
}
