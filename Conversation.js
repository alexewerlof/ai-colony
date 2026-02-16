import { isStr } from "jty"

export class Conversation {
    #chatter = []

    add(name, message) {
        if (!isStr(name)) {
            throw new TypeError(`Expected name to be a string. Got ${name}`)
        }
        if (!isStr(message)) {
            throw new TypeError(`Expected message to be a string. Got ${message}`)
        }

        this.#chatter.push({ name, message })
    }

    isEmpty() {
        return Boolean(this.#chatter.length)
    }

    toString() {
        return this.#chatter.map(({ name, message }) => `- | ${name}: ${message}`).join('')
    }
}