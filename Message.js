import { isStr } from "jty";

const VALID_ROLES = ['system', 'user', 'assistant'];

function partToStr(part) {
    switch (typeof part) {
        case 'string':
            return part
        case 'number':
        case 'boolean':
            return String(part)
        case 'object':
            return part === null ? undefined : JSON.stringify(part)
        default:
            return undefined
    }
}

export class Message {
    #role
    #parts

    constructor(role, ...contents) {
        if (!VALID_ROLES.includes(role)) {
            throw new TypeError(`Invalid role: ${role}`);
        }
        this.#role = role;
        this.#parts = contents;
    }

    get content() {
        return this.#parts.map(partToStr).filter(isStr).join('');
    }

    addPart(...contents) {
        this.#parts.push(...contents);
    }

    toString() {
        return `# ${this.#role}\n${this.content}`;
    }

    toJSON() {
        return {
            role: this.#role,
            content: this.content,
        }
    }
}

export class SystemMessage extends Message {
    constructor(...contents) {
        super('system', ...contents);
    }
}

export class UserMessage extends Message {
    constructor(...contents) {
        super('user', ...contents);
    }
}

export class AssistantMessage extends Message {
    constructor(...contents) {
        super('assistant', ...contents);
    }
}