import { useUser } from "@clerk/tanstack-react-start";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { createSkill } from "#/lib/supabase-server-actions";

interface PublishSkillModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSuccess: () => void;
}

export default function PublishSkillModal({
	isOpen,
	onClose,
	onSuccess,
}: PublishSkillModalProps) {
	const { user } = useUser();
	const userId = user?.id;
	const [isLoading, setIsLoading] = useState(false);
	const [message, setMessage] = useState<{
		type: "success" | "error";
		text: string;
	} | null>(null);
	const [formData, setFormData] = useState({
		title: "",
		description: "",
		category: "",
		tags: "",
		license: "",
		installCommand: "",
		usageExample: "",
		compatibleFrameworks: "",
		requirements: "",
		github_url: "",
	});

	if (!isOpen) return null;

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		if (!userId || !user) {
			setMessage({
				type: "error",
				text: "You must be logged in to create a skill",
			});
			return;
		}

		setIsLoading(true);
		setMessage(null);

		try {
			const tags = formData.tags
				.split(",")
				.map((tag) => tag.trim())
				.filter((tag) => tag.length > 0);

			const compatibleFrameworks = formData.compatibleFrameworks
				.split(",")
				.map((fw) => fw.trim())
				.filter((fw) => fw.length > 0);

			const requirements = formData.requirements
				.split(",")
				.map((req) => req.trim())
				.filter((req) => req.length > 0);

			const result = await createSkill({
				data: {
					title: formData.title,
					description: formData.description,
					category: formData.category,
					tags,
					license: formData.license,
					installCommand: formData.installCommand,
					usageExample: formData.usageExample,
					compatibleFrameworks,
					requirements: requirements.length > 0 ? requirements : undefined,
					github_url: formData.github_url || undefined,
					authorClerkId: userId,
					authorEmail: user.primaryEmailAddress?.emailAddress || "",
					authorImageUrl: user.imageUrl || undefined,
				},
			});

			if (result.success) {
				setMessage({ type: "success", text: "Skill created successfully!" });
				setTimeout(() => {
					onSuccess();
					onClose();
					setFormData({
						title: "",
						description: "",
						category: "",
						tags: "",
						license: "",
						installCommand: "",
						usageExample: "",
						compatibleFrameworks: "",
						requirements: "",
						github_url: "",
					});
					setMessage(null);
				}, 1500);
			} else {
				setMessage({
					type: "error",
					text: result.error || "Failed to create skill",
				});
			}
		} catch (error) {
			setMessage({ type: "error", text: "An unexpected error occurred" });
			console.error(error);
		} finally {
			setIsLoading(false);
		}
	};

	const handleBackdropClick = (e: React.MouseEvent) => {
		if (e.target === e.currentTarget) {
			onClose();
		}
	};

	const handleBackdropKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Escape") {
			onClose();
		}
	};

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: modal backdrop close-on-click is a widely accepted UX pattern
		<div
			className="modal-backdrop animate-fade-in"
			onClick={handleBackdropClick}
			onKeyDown={handleBackdropKeyDown}
		>
			<div className="modal-content animate-scale-up card relative">
				<button
					type="button"
					onClick={onClose}
					className="absolute top-4 right-4 text-text-muted hover:text-white transition-colors cursor-pointer"
					aria-label="Close modal"
				>
					<X size={20} />
				</button>

				<div className="mb-6">
					<h2 className="text-2xl font-bold text-white mb-2">
						Publish a New Skill
					</h2>
					<p className="text-sm text-text-muted">
						Create and share a new reusable agent capability with the community.
					</p>
				</div>

				{message && (
					<div className={`alert ${message.type} mb-6`}>
						{message.type === "success" ? (
							<span className="flex items-center gap-2">
								<Check size={16} className="text-primary" /> {message.text}
							</span>
						) : (
							<span>✗ {message.text}</span>
						)}
					</div>
				)}

				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="form-item">
						<label htmlFor="modal-title" className="form-label">
							Skill Title
						</label>
						<p className="form-description">
							A clear, concise name for your skill
						</p>
						<input
							id="modal-title"
							name="title"
							type="text"
							value={formData.title}
							onChange={handleChange}
							placeholder="e.g., Customer Q&A Synthesizer"
							className="input-field input-field-lg"
							required
							disabled={isLoading}
						/>
					</div>

					<div className="form-item">
						<label htmlFor="modal-description" className="form-label">
							Description
						</label>
						<p className="form-description">
							What does this skill do? How can it be used?
						</p>
						<textarea
							id="modal-description"
							name="description"
							value={formData.description}
							onChange={handleChange}
							placeholder="Describe your skill in detail..."
							className="input-field input-field-textarea input-field-description input-field-lg"
							required
							disabled={isLoading}
						/>
					</div>

					<div className="form-item">
						<label htmlFor="modal-category" className="form-label">
							Category
						</label>
						<p className="form-description">
							Primary category for your skill
						</p>
						<input
							id="modal-category"
							name="category"
							type="text"
							value={formData.category}
							onChange={handleChange}
							placeholder="e.g., Productivity, Engineering, Marketing"
							className="input-field input-field-lg"
							required
							disabled={isLoading}
						/>
					</div>

					<div className="form-item">
						<label htmlFor="modal-tags" className="form-label">
							Tags
						</label>
						<p className="form-description">
							Comma-separated tags to categorize your skill
						</p>
						<input
							id="modal-tags"
							name="tags"
							type="text"
							value={formData.tags}
							onChange={handleChange}
							placeholder="e.g., ai-agents, automation, support"
							className="input-field input-field-lg"
							required
							disabled={isLoading}
						/>
					</div>

					<div className="form-item">
						<label htmlFor="modal-license" className="form-label">
							License
						</label>
						<p className="form-description">
							License type for your skill
						</p>
						<input
							id="modal-license"
							name="license"
							type="text"
							value={formData.license}
							onChange={handleChange}
							placeholder="e.g., MIT, Apache-2.0, GPL-3.0"
							className="input-field input-field-lg"
							required
							disabled={isLoading}
						/>
					</div>

					<div className="form-item">
						<label htmlFor="modal-installCommand" className="form-label">
							Install Command
						</label>
						<p className="form-description">
							How users install and use this skill
						</p>
						<input
							id="modal-installCommand"
							name="installCommand"
							type="text"
							value={formData.installCommand}
							onChange={handleChange}
							placeholder="e.g., npx skilld add customer-qa-synthesizer"
							className="input-field input-field-lg input-field-mono"
							required
							disabled={isLoading}
						/>
					</div>

					<div className="form-item">
						<label htmlFor="modal-usageExample" className="form-label">
							Usage Example
						</label>
						<p className="form-description">
							Provide an example of how to use this skill (code block)
						</p>
						<textarea
							id="modal-usageExample"
							name="usageExample"
							value={formData.usageExample}
							onChange={handleChange}
							placeholder="Show users how to use your skill..."
							className="input-field input-field-textarea input-field-usage input-field-sm"
							required
							disabled={isLoading}
						/>
					</div>

					<div className="form-item">
						<label htmlFor="modal-compatibleFrameworks" className="form-label">
							Compatible Frameworks
						</label>
						<p className="form-description">
							Comma-separated list of compatible frameworks
						</p>
						<input
							id="modal-compatibleFrameworks"
							name="compatibleFrameworks"
							type="text"
							value={formData.compatibleFrameworks}
							onChange={handleChange}
							placeholder="e.g., React, Vue, Angular, Svelte"
							className="input-field input-field-lg"
							required
							disabled={isLoading}
						/>
					</div>

					<div className="form-item">
						<label htmlFor="modal-requirements" className="form-label">
							Requirements (Optional)
						</label>
						<p className="form-description">
							Comma-separated list of requirements or dependencies
						</p>
						<input
							id="modal-requirements"
							name="requirements"
							type="text"
							value={formData.requirements}
							onChange={handleChange}
							placeholder="e.g., Node.js 18+, Python 3.9+, Docker"
							className="input-field input-field-lg"
							disabled={isLoading}
						/>
					</div>

					<div className="form-item">
						<label htmlFor="modal-github_url" className="form-label">
							GitHub URL (Optional)
						</label>
						<p className="form-description">
							Link to the GitHub repository
						</p>
						<input
							id="modal-github_url"
							name="github_url"
							type="text"
							value={formData.github_url}
							onChange={handleChange}
							placeholder="https://github.com/username/repo"
							className="input-field input-field-lg"
							disabled={isLoading}
						/>
					</div>

					<div className="flex justify-end gap-4 border-t border-border-subtle pt-6 mt-8">
						<button
							type="button"
							onClick={onClose}
							className="btn-secondary"
							disabled={isLoading}
						>
							Cancel
						</button>
						<button type="submit" className="btn-primary" disabled={isLoading}>
							{isLoading ? "Publishing..." : "Publish Skill"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
