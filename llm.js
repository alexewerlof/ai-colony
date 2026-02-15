class JSONAPI {
    static SUPPORTED_METHODS = ['GET', 'POST']

    originUrl

    constructor(originStr) {
        this.originUrl = new URL(originStr)
    }

    makeUrl(path) {
        return new URL(path, this.originUrl)
    }

    async fetchResponse(method, path, payload) {
        method = method.toUpperCase()
        if (!JSONAPI.SUPPORTED_METHODS.includes(method)) {
            throw new Error(`Unsupported method: ${method}`)
        }
        const body = payload ? JSON.stringify(payload) : undefined
        const response = await fetch(this.makeUrl(path), {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
            body,
        })
        if (!response.ok) {
            throw new Error(`${method} ${path} failed: ${response.status} ${response.statusText}`)
        }
        return response
    }

    async fetchJson(method, path, payload) {
        const response = await this.fetchResponse(method, path, payload)
        return await response.json()
    }
}

export class LLM {
    api
    model

    constructor(originStr, model) {
        this.api = new JSONAPI(originStr)
        if (typeof model !== 'string' || !model.trim()) {
            throw new Error('Model name must be a non-empty string')
        }
        this.model = model
    }

    async getModels() {
        return await this.api.fetchJson('GET', '/v1/models')
    }

    async completionMessage(messages, options = {}) {
        const response = await this.api.fetchJson('POST', '/v1/chat/completions', {
            model: this.model,
            messages,
            ...options
        })
        console.log(JSON.stringify(response, null, 2))
        const { message } = response.choices[0]
        message.tokens = response.usage?.completion_tokens
        message.duration = response.timing?.predicted_ms
        return message
    }

    async *completionMessageStream(messages, options = {}) {
        const response = await this.api.fetchResponse('POST', '/v1/chat/completions', {
            model: this.model,
            messages,
            stream: true,
            ...options,
        })

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
            const { done, value } = await reader.read()
            if (done) break

            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split('\n')
            buffer = lines.pop()

            for (const line of lines) {
                const trimmed = line.trim()
                if (!trimmed) continue // empty lines are normal in SSE
                
                if (trimmed.startsWith('data: ')) {
                    const data = trimmed.slice(6)
                    if (data === '[DONE]') return
                    
                    try {
                        const json = JSON.parse(data)
                        
                        // Check for error responses
                        if (json.error) {
                            throw new Error(`API Error: ${json.error.message || JSON.stringify(json.error)}`)
                        }
                        
                        // Validate structure
                        if (!json.choices || !json.choices[0]) {
                            console.warn('Unexpected response structure:', json)
                            continue
                        }
                        
                        const content = json.choices[0]?.delta?.content
                        if (content) yield content
                        
                    } catch (e) {
                        // Don't silently swallow - at least log or rethrow
                        if (e.message.startsWith('API Error:')) {
                            throw e // Rethrow API errors
                        }
                        console.error('Failed to parse SSE data:', data, e)
                    }
                } else if (trimmed.startsWith(':')) {
                    // Comment line, safe to ignore
                    continue
                } else if (trimmed) {
                    // Unexpected non-data, non-comment line
                    console.warn('Unexpected SSE line:', trimmed)
                }
            }
        }
    }
}
