import process from 'node:process';
import { glob, readFile } from 'node:fs/promises';
import { LLM } from './llm.js';
import { Thread } from './Thread.js';
import { parseMarkdownWithFrontmatter } from './util/parse.js';
import { AssistantMessage, UserMessage } from './Message.js';
import { Conversation } from './Conversation.js';

process.loadEnvFile('.env');

async function loadSouls() {
    const soulFileNames = await Array.fromAsync(glob('souls/*.md'));
    return await Promise.all(soulFileNames.map(async (soulFileName) => {
        const fileContent = await readFile(soulFileName, 'utf-8');
        const { content, frontmatter } = parseMarkdownWithFrontmatter(fileContent);
        return { ...frontmatter, content };
    }))
}

async function main() {
    const llm = new LLM(
        process.env.LLM_BASE_URL,
        process.env.LLM_MODEL
    );

    const { data: models } = await llm.getModels();
    console.table(models)

    const souls = await loadSouls();

    console.log('Souls loaded:');
    for (const soul of souls) {
        console.log(`- ${soul.name}`);
    }

    
    function pickRandomSoul() {
        return souls[Math.floor(Math.random() * souls.length)]
    }

    const conversation = new Conversation()

    const topic = `Building an content management system for an online product catalog`

    let soul
    
    do {
        const oldSoulName = soul?.name
        soul = pickRandomSoul()
        if (soul.name === oldSoulName) {
            continue
        }
        const thread = new Thread(
            `This is a Slack conversation about ${topic}.`,
            `You will be presented with a conversation history and a role to add to the discourse`,
            `while staying in character and adding thoughtful insights that matches your role.`,
            `Do **NOT** repeat what's already discussed and decided.`
        )
        const userMessage = new UserMessage(`You are ${soul.name} and your role is ${soul.role}. ${soul.content}`)
        if (conversation.isEmpty()) {
            userMessage.addPart(`Kick start the conversation.`)
        } else {
            userMessage.addPart(`Below is the conversation so far:\n${conversation.toString()}`)
        }
        userMessage.addPart(`What do you add to the conversation? Skip the greetings and go to the point.`)
    
        thread.add(userMessage)
        const assistantResponse = new AssistantMessage()
        
        console.log(`\n# ${soul.name}:`)
        for await (const response of llm.completionMessageStream(thread.messages)) {
            process.stdout.write(response);
            assistantResponse.addPart(response);
        }
    
        process.stdout.write('\n')
    
        conversation.add(soul.name, assistantResponse.content);
    } while (true)
}

main().catch(console.error);