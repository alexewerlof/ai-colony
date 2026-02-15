const VALID_ROLES = ['system', 'user', 'assistant'];

export class Message {
    #role
    #contents

    constructor(role, ...contents) {
        if (!VALID_ROLES.includes(role)) {
            throw new TypeError(`Invalid role: ${role}`);
        }
        this.#role = role;
        this.#contents = contents;
    }

    get content() {
        return this.#contents.join('');
    }

    appendContent(...contents) {
        this.#contents.push(...contents);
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