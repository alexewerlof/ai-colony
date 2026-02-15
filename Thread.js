import { isA } from "jty";
import { Message, SystemMessage } from "./Message.js";
import { isMessage, system } from "./msg.js";

export class Thread {
    #regularMessages = [];

    constructor(...systemMessageParts) {
        this.systemMessage = new SystemMessage(...systemMessageParts);
    }

    add(...messages) {
        for (const message of messages) {
            if (!isA(message, Message)) {
                throw new TypeError(`Expected instance of Message, got ${typeof message}`);
            }
            this.#regularMessages.push(message);
        }
    }

    reset() {
        this.#regularMessages = [];
    }

    get messages() {
        return [
            this.systemMessage.toJSON(),
            ...this.#regularMessages.map(msg => msg.toJSON()),
        ]
    }

    toString() {
        return this.messages.map(msg => `# ${msg.role}\n${msg.content}`).join('\n\n');
    }
}