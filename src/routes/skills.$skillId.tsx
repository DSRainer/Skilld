import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Bookmark, Check, ChevronLeft, Copy, Download, ExternalLink, Github, User, Tag, Code, Shield, Package } from "lucide-react";
import { useState } from "react";
import { getSkillById, incrementDownloads, incrementBookmarks, decrementBookmarks } from "#/lib/supabase-server-actions";

export const Route = createFileRoute("/skills/$skillId")({
	component: SkillDetail,
	loader: ({ params }) => getSkillById({ data: { skillId: params.skillId } }),
	errorComponent: () => (
		<div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
			<div className="text-center">
				<h1 className="text-3xl font-bold mb-4 text-white">Skill Not Found</h1>
				<p className="text-gray-400">
					The skill you're looking for doesn't exist or has been deleted.
				</p>
			</div>
		</div>
	),
});

function SkillDetail() {
	const navigate = useNavigate();
	const skill = Route.useLoaderData() as any;
	const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
	const [bookmarked, setBookmarked] = useState(false);
	const [bookmarkCount, setBookmarkCount] = useState(skill.bookmarks || 0);
	const [downloadCount, setDownloadCount] = useState(skill.downloads || 0);

	const copyToClipboard = async (text: string, index: number) => {
		await navigator.clipboard.writeText(text);
		setCopiedIndex(index);
		if (index === 0) {
			await incrementDownloads({ data: { skillId: skill.id } });
			setDownloadCount((prev: number) => prev + 1);
		}
		setTimeout(() => setCopiedIndex(null), 2000);
	};

	const handleBookmark = async () => {
		try {
			if (bookmarked) {
				await decrementBookmarks({ data: { skillId: skill.id } });
				setBookmarked(false);
				setBookmarkCount((prev: number) => prev - 1);
			} else {
				await incrementBookmarks({ data: { skillId: skill.id } });
				setBookmarked(true);
				setBookmarkCount((prev: number) => prev + 1);
			}
		} catch (error) {
			console.error("Error toggling bookmark:", error);
		}
	};

	const formatDate = (timestamp: string | null | undefined) => {
		if (!timestamp) return "";
		const date = new Date(timestamp);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
				<button
					type="button"
					onClick={() => navigate({ to: "/skills" })}
					className="flex items-center gap-2 text-purple-300 hover:text-white transition-colors mb-8"
				>
					<ChevronLeft size={20} />
					<span>Back to Registry</span>
				</button>

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					<div className="lg:col-span-2 space-y-6">
						<div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
							<div className="flex items-start justify-between mb-6">
								<div>
									<h1 className="text-4xl font-bold text-white mb-2">{skill.title}</h1>
									<p className="text-purple-300 text-lg">{skill.description}</p>
								</div>
								<button
									type="button"
									onClick={handleBookmark}
									className={`p-3 rounded-xl transition-all ${
										bookmarked
											? "bg-purple-600 text-white"
											: "bg-gray-700 text-gray-300 hover:bg-gray-600"
									}`}
								>
									<Bookmark size={24} fill={bookmarked ? "currentColor" : "none"} />
								</button>
							</div>

							<div className="bg-gray-900/50 rounded-xl p-6 mb-6">
								<div className="flex items-center justify-between mb-4">
									<span className="text-gray-400 text-sm font-mono">Install Command</span>
									<button
										type="button"
										onClick={() => copyToClipboard(skill.install_command, 0)}
										className="flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors text-sm"
									>
										{copiedIndex === 0 ? (
											<>
												<Check size={16} />
												Copied!
											</>
										) : (
											<>
												<Copy size={16} />
												Copy
											</>
										)}
									</button>
								</div>
								<div className="bg-black/50 rounded-lg p-4 font-mono text-green-400 text-sm overflow-x-auto">
									<span className="text-purple-400">$</span> {skill.install_command}
								</div>
							</div>

							<div className="flex items-center gap-6 text-sm">
								<div className="flex items-center gap-2 text-gray-400">
									<Download size={18} />
									<span>{downloadCount} downloads</span>
								</div>
								<div className="flex items-center gap-2 text-gray-400">
									<Bookmark size={18} />
									<span>{bookmarkCount} bookmarks</span>
								</div>
							</div>
						</div>

						<div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20">
							<h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
								<Code size={24} className="text-purple-400" />
								Usage Example
							</h2>
							<div className="bg-black/50 rounded-xl p-6 overflow-x-auto border border-purple-500/10">
								<pre className="font-mono text-sm text-green-400 whitespace-pre-wrap leading-relaxed">
									<code>{skill.usage_example}</code>
								</pre>
							</div>
							<button
								type="button"
								onClick={() => copyToClipboard(skill.usage_example, 1)}
								className="mt-4 flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors text-sm"
							>
								{copiedIndex === 1 ? (
									<>
										<Check size={16} />
										Copied!
									</>
								) : (
									<>
										<Copy size={16} />
										Copy Example
									</>
								)}
							</button>
						</div>
					</div>

					<div className="space-y-6">
						<div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
							<h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
								<User size={20} className="text-purple-400" />
								Author
							</h3>
							<div className="flex items-center gap-3">
								{skill.author_image_url ? (
									<img
										src={skill.author_image_url}
										alt={skill.author_email}
										className="w-12 h-12 rounded-full"
									/>
								) : (
									<div className="w-12 h-12 rounded-full bg-purple-600/20 flex items-center justify-center">
										<User size={24} className="text-purple-400" />
									</div>
								)}
								<div>
									<p className="text-white font-medium">{skill.author_email}</p>
									<p className="text-gray-400 text-sm">{formatDate(skill.created_at)}</p>
								</div>
							</div>
						</div>

						<div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
							<h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
								<Package size={20} className="text-purple-400" />
								Details
							</h3>
							<div className="space-y-4">
								<div>
									<p className="text-gray-400 text-sm mb-1">Category</p>
									<span className="inline-block px-3 py-1 bg-purple-600/20 text-purple-300 rounded-lg text-sm">
										{skill.category}
									</span>
								</div>
								<div>
									<p className="text-gray-400 text-sm mb-1">License</p>
									<span className="inline-block px-3 py-1 bg-green-600/20 text-green-300 rounded-lg text-sm">
										{skill.license}
									</span>
								</div>
							</div>
						</div>

						<div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
							<h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
								<Tag size={20} className="text-purple-400" />
								Tags
							</h3>
							<div className="flex flex-wrap gap-2">
								{skill.tags?.map((tag: string) => (
									<span
										key={tag}
										className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-lg text-sm"
									>
										{tag}
									</span>
								))}
							</div>
						</div>

						<div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
							<h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
								<Code size={20} className="text-purple-400" />
								Compatible Frameworks
							</h3>
							<div className="flex flex-wrap gap-2">
								{skill.compatible_frameworks?.map((fw: string) => (
									<span
										key={fw}
										className="px-3 py-1 bg-orange-600/20 text-orange-300 rounded-lg text-sm"
									>
										{fw}
									</span>
								))}
							</div>
						</div>

						{skill.requirements && skill.requirements.length > 0 && (
							<div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
								<h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
									<Shield size={20} className="text-purple-400" />
									Requirements
								</h3>
								<div className="flex flex-wrap gap-2">
									{skill.requirements?.map((req: string) => (
										<span
											key={req}
											className="px-3 py-1 bg-yellow-600/20 text-yellow-300 rounded-lg text-sm"
										>
											{req}
										</span>
									))}
								</div>
							</div>
						)}

						{skill.github_url && (
							<a
								href={skill.github_url}
								target="_blank"
								rel="noopener noreferrer"
								className="block bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20 hover:bg-gray-700/50 transition-colors"
							>
								<h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
									<Github size={20} className="text-purple-400" />
									Repository
								</h3>
								<p className="text-gray-400 text-sm truncate">{skill.github_url}</p>
								<ExternalLink size={16} className="text-purple-400 mt-2" />
							</a>
						)}

						<div className="flex gap-3">
							<button
								type="button"
								onClick={() => copyToClipboard(skill.install_command, 0)}
								className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
							>
								<Copy size={18} />
								Copy Command
							</button>
							<button
								type="button"
								onClick={() => navigate({ to: "/skills" })}
								className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-medium py-3 px-6 rounded-xl transition-colors"
							>
								Back to Registry
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
