import { createServerFn } from '@tanstack/react-start';
import { supabase } from './supabase';

// Slugify function
function slugify(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^\w\s-]/g, '') // Remove special characters
		.replace(/\s+/g, '-') // Replace spaces with hyphens
		.replace(/-+/g, '-') // Replace multiple hyphens with single
		.trim();
}

// Ensure unique slug
async function ensureUniqueSlug(baseSlug: string): Promise<string> {
	let slug = baseSlug;
	let counter = 1;

	while (true) {
		const { data: existing } = await supabase
			.from('skills')
			.select('slug')
			.eq('slug', slug)
			.single();

		if (!existing) return slug;

		slug = `${baseSlug}-${counter}`;
		counter++;
	}
}

// Get skills with optional search
export const getSkills = createServerFn({ method: 'GET' })
	.validator((input: unknown) => {
		const data = input as { searchTerm?: string; limit?: number };
		return {
			searchTerm: data.searchTerm || '',
			limit: data.limit || 50,
		};
	})
	.handler(async ({ data }) => {
		let query = supabase
			.from('skills')
			.select('*')
			.order('created_at', { ascending: false })
			.limit(data.limit);

		if (data.searchTerm) {
			query = query.or(
				`title.ilike.%${data.searchTerm}%,description.ilike.%${data.searchTerm}%,tags.cs.{${data.searchTerm}}`,
			);
		}

		const { data: skills, error } = await query;

		if (error) {
			console.error('Error fetching skills:', error);
			return [];
		}

		return skills || [];
	});

// Get skill by ID
export const getSkillById = createServerFn({ method: 'GET' })
	.validator((input: unknown) => {
		const data = input as { skillId: string };
		if (!data.skillId) throw new Error('Skill ID is required');
		return { skillId: data.skillId };
	})
	.handler(async ({ data }) => {
		const { data: skill, error } = await supabase
			.from('skills')
			.select('*')
			.eq('id', data.skillId)
			.single();

		if (error) {
			console.error('Error fetching skill:', error);
			throw new Error('Skill not found');
		}

		return skill;
	});

// Get skill by slug
export const getSkillBySlug = createServerFn({ method: 'GET' })
	.validator((input: unknown) => {
		const data = input as { slug: string };
		if (!data.slug) throw new Error('Slug is required');
		return { slug: data.slug };
	})
	.handler(async ({ data }) => {
		const { data: skill, error } = await supabase
			.from('skills')
			.select('*')
			.eq('slug', data.slug)
			.single();

		if (error) {
			console.error('Error fetching skill by slug:', error);
			throw new Error('Skill not found');
		}

		return skill;
	});

// Create skill input interface
interface CreateSkillInput {
	title: string;
	description: string;
	category: string;
	tags: string[];
	license: string;
	installCommand: string;
	usageExample: string;
	compatibleFrameworks: string[];
	requirements?: string[];
	github_url?: string;
	authorClerkId: string;
	authorEmail: string;
	authorImageUrl?: string;
}

// Create skill
export const createSkill = createServerFn({ method: 'POST' })
	.validator((input: unknown): CreateSkillInput => {
		const data = input as CreateSkillInput;
		if (!data.title || !data.description || !data.installCommand) {
			throw new Error('Missing required fields');
		}
		return data;
	})
	.handler(async ({ data }) => {
		try {
			// Generate unique slug
			const baseSlug = slugify(data.title);
			const slug = await ensureUniqueSlug(baseSlug);

			const { data: skill, error } = await supabase
				.from('skills')
				.insert({
					title: data.title,
					slug,
					description: data.description,
					category: data.category,
					tags: data.tags,
					license: data.license,
					install_command: data.installCommand,
					usage_example: data.usageExample,
					compatible_frameworks: data.compatibleFrameworks,
					requirements: data.requirements || null,
					github_url: data.github_url || null,
					author_clerk_id: data.authorClerkId,
					author_email: data.authorEmail,
					author_image_url: data.authorImageUrl || null,
					bookmarks: 0,
					downloads: 0,
				})
				.select()
				.single();

			if (error) {
				console.error('Error creating skill:', error);
				return {
					success: false,
					data: null,
					error: error.message,
				};
			}

			return {
				success: true,
				data: skill,
				error: null,
			};
		} catch (error) {
			console.error('Error creating skill:', error);
			return {
				success: false,
				data: null,
				error: error instanceof Error ? error.message : 'Failed to create skill',
			};
		}
	});

// Increment downloads
export const incrementDownloads = createServerFn({ method: 'POST' })
	.validator((input: unknown) => {
		const data = input as { skillId: string };
		if (!data.skillId) throw new Error('Skill ID is required');
		return { skillId: data.skillId };
	})
	.handler(async ({ data }) => {
		const { error } = await supabase.rpc('increment_downloads', {
			skill_id: data.skillId,
		});

		if (error) {
			console.error('Error incrementing downloads:', error);
			return { success: false };
		}

		return { success: true };
	});

// Increment bookmarks
export const incrementBookmarks = createServerFn({ method: 'POST' })
	.validator((input: unknown) => {
		const data = input as { skillId: string };
		if (!data.skillId) throw new Error('Skill ID is required');
		return { skillId: data.skillId };
	})
	.handler(async ({ data }) => {
		const { error } = await supabase.rpc('increment_bookmarks', {
			skill_id: data.skillId,
		});

		if (error) {
			console.error('Error incrementing bookmarks:', error);
			return { success: false };
		}

		return { success: true };
	});

// Decrement bookmarks
export const decrementBookmarks = createServerFn({ method: 'POST' })
	.validator((input: unknown) => {
		const data = input as { skillId: string };
		if (!data.skillId) throw new Error('Skill ID is required');
		return { skillId: data.skillId };
	})
	.handler(async ({ data }) => {
		const { error } = await supabase.rpc('decrement_bookmarks', {
			skill_id: data.skillId,
		});

		if (error) {
			console.error('Error decrementing bookmarks:', error);
			return { success: false };
		}

		return { success: true };
	});
