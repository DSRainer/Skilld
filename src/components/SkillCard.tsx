import { Link, useNavigate } from "@tanstack/react-router";
import {
	ArrowBigUp,
	ArrowUpRight,
	Bookmark,
	Check,
	Copy,
	MessageSquare,
	User,
} from "lucide-react";
import { useState } from "react";
import { incrementDownloads, incrementBookmarks, decrementBookmarks } from "#/lib/supabase-server-actions";

interface SkillCardProps {
	id: string;
	title: string;
	slug: string;
	description: string;
	category: string;
	tags: string[];
	license: string;
	installCommand: string;
	usageExample: string;
	compatibleFrameworks: string[];
	requirements?: string[];
	github_url?: string;
	bookmarks: number;
	downloads: number;
	createdAt: string;
	authorClerkId: string;
	authorEmail: string;
	authorImageUrl?: string;
}

const SkillCard = ({
	id,
	title,
	description,
	category,
	tags,
	installCommand,
	bookmarks,
	downloads,
	createdAt,
	authorEmail,
	authorImageUrl,
}: SkillCardProps) => {
	const navigate = useNavigate();
	const [copied, setCopied] = useState(false);
	const [bookmarked, setBookmarked] = useState(false);
	const [bookmarkCount, setBookmarkCount] = useState(bookmarks);

	const handleCopy = async (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		try {
			await navigator.clipboard.writeText(installCommand);
			setCopied(true);
			// Increment downloads
			await incrementDownloads({ data: { skillId: id } });
			setTimeout(() => setCopied(false), 1000);
		} catch {
			setCopied(false);
		}
	};

	const handleBookmark = async (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		try {
			if (bookmarked) {
				await decrementBookmarks({ data: { skillId: id } });
				setBookmarked(false);
				setBookmarkCount((prev: number) => prev - 1);
			} else {
				await incrementBookmarks({ data: { skillId: id } });
				setBookmarked(true);
				setBookmarkCount((prev: number) => prev + 1);
			}
		} catch (error) {
			console.error("Error toggling bookmark:", error);
		}
	};

	const handleCardClick = (e: React.MouseEvent) => {
		if ((e.target as HTMLElement).closest("button, a")) {
			return;
		}
		navigate({ to: "/skills/$skillId", params: { skillId: id } });
	};

	const formatDate = (dateString: string) => {
		if (!dateString) return "Unknown Date";
		const date = new Date(dateString);
		if (isNaN(date.getTime())) return "Unknown Date";
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	return (
		<article className="skill-card cursor-pointer" onClick={handleCardClick}>
			<div className="chrome">
				<div className="chrome-bar">
					<div className="lights">
						<div className="light red" />
						<div className="light amber" />
						<div className="light green" />
					</div>
					<div className="host">registry.sh</div>
				</div>
			</div>
			<div className="body">
				<div className="meta">
					<div className="author">
						{authorImageUrl ? (
							<img
								src={authorImageUrl}
								alt={authorEmail}
								className="avatar"
							/>
						) : (
							<div className="avatar-placeholder">
								<User size={20} />
							</div>
						)}
						<div className="author-copy">
							<p>{authorEmail}</p>
							<p>{formatDate(createdAt)}</p>
						</div>
					</div>
					<p className="category">{category}</p>
				</div>
				<div className="summary">
					<h3>{title}</h3>
					<p>{description}</p>
				</div>
				<div className="command">
					<div className="command-copy">
						<span>{">_"}</span>
						<p className="command-text">{installCommand}</p>
					</div>
					<button
						type="button"
						className="copy"
						aria-label={
							copied ? `Copied ${installCommand}` : `Copy ${installCommand}`
						}
						onClick={handleCopy}
					>
						{copied ? <Check size={16} color="#32CD32" /> : <Copy size={16} />}
					</button>
				</div>
				<div className="footer">
					<div className="stats">
						<button type="button" className="upvote" disabled>
							<ArrowBigUp size={16} fill="currentColor" />
							<span>{tags.length}</span>
						</button>

						<div className="comments">
							<MessageSquare size={14} fill="currentColor" />
							<span>{downloads}</span>
						</div>
					</div>
					<div className="actions">
						<Link
							to="/skills/$skillId"
							params={{ skillId: id }}
							className="open"
							title={`Open ${title}`}
							onClick={(e) => e.stopPropagation()}
						>
							<span>Open</span>
							<ArrowUpRight size={14} />
						</Link>
						<button
							type="button"
							className={`save ${bookmarked ? "active" : ""}`}
							aria-label="Bookmark"
							onClick={handleBookmark}
						>
							<Bookmark size={16} fill={bookmarked ? "currentColor" : "none"} />
							<span>{bookmarkCount}</span>
						</button>
					</div>
				</div>
			</div>
		</article>
	);
};

export default SkillCard;
