import { isStrLen } from 'jty';
import * as msg from './msg.js';
import { parseMarkdownWithFrontmatter } from './util/parse.js';

export class Persona {
    frontmatter
    content

    constructor(frontmatter, content) {
        this.frontmatter = frontmatter;
        this.content = content;
    }

    get name() {
        return this.frontmatter.name;
    }

    get maxTokens() {
        return this.frontmatter?.max_tokens || 4096;
    }

    get temperature() {
        return this.frontmatter?.temperature || 0.5;
    }

    get systemContent() {
        return [
            `You are ${this.name}.`,
            `Your character: ${this.content}.`,
            `Your job is to contribute to this converstion with a`,
            `message that matches your character and concerns.`,
        ].join(' ')    
    }
}
