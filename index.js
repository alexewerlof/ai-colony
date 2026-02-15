import process from 'node:process';
import { glob, readFile } from 'node:fs/promises';
import { LLM } from './llm.js';
import { Thread } from './Thread.js';
import * as msg from './msg.js'
import { Persona } from './persona.js';
import { parseMarkdownWithFrontmatter } from './util/parse.js';
import { AssistantMessage, UserMessage } from './Message.js';

process.loadEnvFile('.env');

async function loadPersonas() {
    const soulFileNames = await Array.fromAsync(glob('souls/*.md'));
    return await Promise.all(soulFileNames.map(async (soulFileName) => {
        const fileContent = await readFile(soulFileName, 'utf-8');
        const { content, frontmatter } = parseMarkdownWithFrontmatter(fileContent);
        return new Persona(frontmatter, content);
    }))
}

async function main() {
    const llm = new LLM(
        process.env.LLM_BASE_URL,
        process.env.LLM_MODEL
    );

    const { data: models } = await llm.getModels();
    console.table(models)

    const personas = await loadPersonas();

    console.log('Personas loaded:');
    for (const persona of personas) {
        console.log(`- ${persona.name}`);
    }

    const thread = new Thread('You are a participant in a conversation about building a 10 story digital shopping mall. You will be talking with other participants who have different perspectives and expertise. Your goal is to contribute to the conversation in a way that matches your character and concerns. Always stay in character and provide thoughtful insights related to the topic.');

    thread.add(new UserMessage('Tell me a joke'));

    const assistantResponse = new AssistantMessage()
    
    for await (const response of llm.completionMessageStream(thread.messages)) {
        process.stdout.write(response);
        assistantResponse.appendContent(response);
    }

    process.stdout.write('\n')

    thread.add(assistantResponse);
    
    console.log(thread.toString());
}

main().catch(console.error);