import { test, describe } from 'node:test';
import { strict as assert } from 'node:assert';
import { parseMarkdownWithFrontmatter } from './parse.js';

describe('parseMarkdownWithFrontmatter', () => {
    test('parses basic frontmatter and content', () => {
        const markdown = `---
name: Kalle
role: Systems Engineer
---

An engineer who is primary interested to learn how things work.`;

        const result = parseMarkdownWithFrontmatter(markdown);
        
        assert.equal(result.frontmatter.name, 'Kalle');
        assert.equal(result.frontmatter.role, 'Systems Engineer');
        assert.equal(result.content, 'An engineer who is primary interested to learn how things work.');
    });

    test('handles multiline content', () => {
        const markdown = `---
name: Heidi
role: Manager
---

Kalle's boss whose job is to control and manage the team.

She is very strict about deadlines.`;

        const result = parseMarkdownWithFrontmatter(markdown);
        
        assert.equal(result.frontmatter.name, 'Heidi');
        assert.equal(result.frontmatter.role, 'Manager');
        assert.ok(result.content.includes('Kalle\'s boss'));
        assert.ok(result.content.includes('strict about deadlines'));
    });

    test('throws error when frontmatter is missing', () => {
        const markdown = `Just plain content without front-matter.`;
        
        assert.throws(
            () => parseMarkdownWithFrontmatter(markdown),
            { message: /Front-matter not found/ }
        );
    });

    test('handles empty content', () => {
        const markdown = `---
name: Joe
role: Customer
---

`;

        const result = parseMarkdownWithFrontmatter(markdown);
        
        assert.equal(result.frontmatter.name, 'Joe');
        assert.equal(result.frontmatter.role, 'Customer');
        assert.equal(result.content, '');
    });

    test('parses multiple frontmatter fields with correct types', () => {
        const markdown = `---
name: Test User
role: Tester
age: 30
location: Remote
---

Some content here.`;

        const result = parseMarkdownWithFrontmatter(markdown);
        
        assert.equal(result.frontmatter.name, 'Test User');
        assert.equal(result.frontmatter.role, 'Tester');
        assert.equal(result.frontmatter.age, 30);
        assert.equal(result.frontmatter.location, 'Remote');
        assert.equal(result.content, 'Some content here.');
    });
});
