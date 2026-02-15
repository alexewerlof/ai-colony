import process from 'node:process'
import { LLM } from './llm.js'
import * as msg from './msg.js'

process.loadEnvFile('.env')

async function main() {
	const api = new LLM(
		process.env.LLM_BASE_URL,
		process.env.LLM_MODEL
	)

	const messages = [
		msg.user('tell me a joke'),
	]

	for await (const chunk of api.completionMessageStream(messages)) {
		process.stdout.write(chunk)
	}

	process.stdout.write('\n')
}

main().catch(console.error)
