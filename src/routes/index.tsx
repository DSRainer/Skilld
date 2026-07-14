import { useAuth } from "@clerk/tanstack-react-start";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Terminal } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { getSkills } from "#/lib/supabase-server-actions";
import PublishSkillModal from "../components/PublishSkillModal";
import SkillCard from "../components/SkillCard";

const DarkVeil = lazy(() => import("../components/DarkVeil"));

export const Route = createFileRoute("/")({
	component: Home,
	loader: () => getSkills({ data: { searchTerm: "", limit: 10 } }),
});

function Home() {
	const skills = Route.useLoaderData();
	const router = useRouter();
	const { isSignedIn } = useAuth();
	const [isModalOpen, setIsModalOpen] = useState(false);

	const handlePublishClick = (e: React.MouseEvent) => {
		e.preventDefault();
		if (!isSignedIn) {
			router.navigate({ to: "/sign-in/$" });
		} else {
			setIsModalOpen(true);
		}
	};

	return (
		<div id="home">
			<section className="hero">
				<div className="hero-veil" aria-hidden="true">
					<Suspense fallback={<div className="w-full h-full bg-[#050505]" />}>
						<DarkVeil
							hueShift={-5}
							noiseIntensity={0}
							scanlineIntensity={0}
							speed={0.5}
							scanlineFrequency={0}
							warpAmount={0}
							resolutionScale={1.25}
						/>
					</Suspense>
				</div>
				<div className="copy mt-8">
					<h1>
						The Registry for <br />
						<span className="text-gradient"> Agentic Intelligence</span>
					</h1>
					<p>
						A high-performance driven registry for procedural agentic skills.
						Discover, publish and, operate reusable agent capabilities from a
						route-driven workspace.
					</p>
				</div>
				<div className="actions">
					<Link to="/skills" className="btn-primary">
						<Terminal size={18} /> <span>Browse Registry</span>
					</Link>
					<button
						onClick={handlePublishClick}
						className="btn-secondary cursor-pointer"
					>
						Publish Skill
					</button>
				</div>
			</section>

			<section className="latest">
				<div className="space-y-2">
					<h2>
						Recently Created
						<span className="text-gradient"> Skills</span>
					</h2>
					<p>
						Latest Skills from the registry. Explore new ways to enhance your
						applications.
					</p>
				</div>
				<div>
					{skills.length > 0 ? (
						<div className="skills-grid">
							{skills.map((skill: any) => (
								<SkillCard
									key={skill.id}
									id={skill.id}
									title={skill.title}
									slug={skill.slug}
									description={skill.description}
									category={skill.category}
									tags={skill.tags}
									license={skill.license}
									installCommand={skill.install_command}
									usageExample={skill.usage_example}
									compatibleFrameworks={skill.compatible_frameworks}
									requirements={skill.requirements}
									github_url={skill.github_url}
									bookmarks={skill.bookmarks}
									downloads={skill.downloads}
									createdAt={skill.created_at}
									authorClerkId={skill.author_clerk_id}
									authorEmail={skill.author_email}
									authorImageUrl={skill.author_image_url}
								/>
							))}
						</div>
					) : (
						<p>No skills have been created yet.</p>
					)}
				</div>
			</section>

			<PublishSkillModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				onSuccess={() => router.invalidate()}
			/>
		</div>
	);
}
