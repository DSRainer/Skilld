import { useAuth } from "@clerk/tanstack-react-start";
import { createFileRoute, Outlet, useMatch, useRouter } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { getSkills } from "#/lib/supabase-server-actions";
import PublishSkillModal from "../components/PublishSkillModal";
import SkillCard from "../components/SkillCard";

export const Route = createFileRoute("/skills")({
	component: SkillsPage,
	loader: () => getSkills({ data: { searchTerm: "", limit: 50 } }),
});

function SkillsPage() {
	const initialSkills = Route.useLoaderData();
	const router = useRouter();
	const { isSignedIn } = useAuth();
	const [skills, setSkills] = useState(initialSkills);
	const [searchTerm, setSearchTerm] = useState("");
	const [isSearching, setIsSearching] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);

	// Check if a child route (e.g., /skills/$skillId) is active.
	// If so, render only the child route's component via Outlet
	// instead of the skills list.
	const isSkillDetailActive = useMatch({
		from: "/skills/$skillId",
		shouldThrow: false,
	});

	if (isSkillDetailActive) {
		return <Outlet />;
	}

	const handlePublishClick = (e: React.MouseEvent) => {
		e.preventDefault();
		if (!isSignedIn) {
			router.navigate({ to: "/sign-in/$" });
		} else {
			setIsModalOpen(true);
		}
	};

	const handleSearch = async (value: string) => {
		setSearchTerm(value);
		setIsSearching(true);
		try {
			const results = await getSkills({ data: { searchTerm: value, limit: 50 } });
			setSkills(results);
		} catch (error) {
			console.error("Search error:", error);
		} finally {
			setIsSearching(false);
		}
	};

	return (
		<div id="skills-page">
			<div className="intro">
				<header>
					<h1>Registry</h1>
					<p>Browse and discover reusable agent capabilities</p>
				</header>
				<button
					type="button"
					onClick={handlePublishClick}
					className="btn-primary cursor-pointer"
				>
					Publish Skill
				</button>
			</div>

			<div className="search-bar">
				<div className="row">
					<div className="field">
						<Search className="icon" size={20} />
						<input
							type="text"
							placeholder="Search skills..."
							value={searchTerm}
							onChange={(e) => handleSearch(e.target.value)}
							className="search-input"
							disabled={isSearching}
						/>
					</div>
				</div>
				<p className="status">
					{isSearching
						? "Searching..."
						: `Found ${skills.length} skill${skills.length !== 1 ? "s" : ""}`}
				</p>
			</div>

			<div className="results">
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
					<div className="text-center py-12">
						<p className="text-text-muted mb-4">
							{searchTerm
								? "No skills match your search."
								: "No skills have been published yet."}
						</p>
						{!searchTerm && (
							<button
								type="button"
								onClick={handlePublishClick}
								className="btn-primary cursor-pointer mx-auto"
							>
								Be the first to publish a skill
							</button>
						)}
					</div>
				)}
			</div>

			<PublishSkillModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				onSuccess={async () => {
					try {
						const results = await getSkills({ data: { searchTerm, limit: 50 } });
						setSkills(results);
					} catch (error) {
						console.error("Error refreshing skills list:", error);
					}
				}}
			/>
		</div>
	);
}
