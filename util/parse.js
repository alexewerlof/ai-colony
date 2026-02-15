import yaml from 'js-yaml';
import { isStr } from 'jty';

/**
 * Parses a markdown string with YAML front-matter.
 * @param {string} markdownStr - The markdown content with front-matter
 * @returns {{content: string, frontmatter: Object}} - Parsed content and frontmatter object
 * @throws {Error} - If front-matter format is invalid
 */
export function parseMarkdownWithFrontmatter(markdownStr) {
    if (!isStr(markdownStr)) {
        throw new Error(`Expected a string input for markdown parsing, got ${typeof markdownStr}`);
    }
    const frontMatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
    const match = markdownStr.match(frontMatterRegex);
    
    if (!match) {
        throw new Error(`Invalid markdown format. Front-matter not found in ${markdownStr}`);
    }
    
    const [, frontMatterText, content] = match;
    
    // Parse YAML front-matter using js-yaml
    const frontmatter = yaml.load(frontMatterText) || {};
    
    return {
        content: content.trim(),
        frontmatter
    };
}
