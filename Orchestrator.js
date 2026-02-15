export class Orchestrator {
    personaChatLog = []
    topic = 'Building a 10 story digital shopping mall.'

    constructor(topic) {
        this.topic = topic
    }

    add(name, quote) {
        this.personaChatLog.push({
            name,
            quote,
        })
    }

    get dialogArr() {
        return this.personaChatLog.map(({ name, quote }) => `${name}: ${quote}`)
    }

    get messages() {
        const ret = []
        for (const log of this.personaChatLog) {
            ret.push(`${log.name}: ${log.quote}`)
        }
        return ret.join('\n\n')
    }

    async compress() {
        const messages = [
            msg.system(
                'Below is a conversation between multiple individuals on the topic of',
                this.topic,
                '',
                'I want you to read through the conversation and summarize it.'
            ),
            msg.user(
                this.dialogArr,
            )
        ]
        const summaryMessage = await api.completionMessage(messages);
        this.lastSummary = summaryMessage.content;
    }
}