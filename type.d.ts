interface SkillRecord {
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
    createdAt: Date;
    authorClerkId: string;
    authorEmail: string;
}