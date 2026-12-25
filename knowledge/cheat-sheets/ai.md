# AI & LLMs for Developers — Cheat Sheet

> **In one line:** an LLM predicts the next piece of text; developers make it useful by giving it the right instructions, data and tools, and by testing its answers.

## Language models, tokens and context

- **LLM (Large Language Model)** — a model trained on huge amounts of text to predict the next word piece.
- **Token** — a word piece (about ¾ of a word). Cost and limits are counted in tokens.
- **Context window** — how many tokens the model can read at once (prompt + answer).
- **Transformer / attention** — the design that lets each word "look at" all other words.
- **Temperature** — randomness. Lower values usually reduce variation. Results can still vary.
- **Hallucination** — a confident but wrong answer. Reduce it with real data (RAG), citations and "say you don't know".

> **Example** A support assistant can summarize a supplied conversation. It needs a trusted source for the actual shipping date.

## Prompting and structured output

- Say the role, the task, the context, the rules and the output format.
- Give examples (**few-shot**).
- **System prompt** — standing rules for the whole chat.
- **Structured output** — ask for JSON that matches a schema, so code can read it.

> **Example** Ask for an order ID, issue and next action from a support ticket. Specify that a missing ID must stay empty, then validate the fields.

## Embeddings and similarity search

- **Embedding** — a list of numbers that captures meaning. Similar texts → close numbers.
- **Cosine similarity** — how close two embeddings are.
- **Vector database** — stores embeddings and finds the nearest ones fast (pgvector, Pinecone, Qdrant).

> **Example** The question “How can I return this?” can match a policy called “Refunds and exchanges” even when the wording differs.

## Retrieval-augmented generation (RAG)

Let the model answer from *your* documents without retraining it.
```
Prepare: documents → split into chunks → embed → store in a vector DB
Answer:  question → embed → find the most similar chunks
         → put chunks + question in the prompt → LLM answers with sources
```
- Better results: good chunk sizes, **hybrid search** (vectors + keywords), a **reranker**, filters, citations.
- **RAG vs fine-tuning** — RAG adds *knowledge*; fine-tuning changes *style or behaviour*.

> **Example** Retrieve the current cancellation policy, pass the relevant paragraph to the model and link the answer to that paragraph. If no policy matches, say so.

## Tools and agents

- **Tool calling** — the model asks your code to run a function (`get_weather("Chennai")`) and uses the result.
- **Agent** — an LLM in a loop: think → use a tool → look at the result → repeat until done.
- **MCP (Model Context Protocol)** — a standard way to plug tools and data sources into AI apps.
- Keep agents safe: step limits, timeouts, approval for risky actions.

> **Example** A support assistant can request a read-only delivery lookup. The application verifies the user's permission before retrieving that shipment.

## Evaluating answers

- Keep a test set of real questions with expected answers.
- Score with exact checks, **LLM-as-judge** (with a rubric), and RAG checks (did it find the right chunks? is the answer grounded?).
- Run evals on every prompt or model change.

> **Example** Keep a test question about an expired return window. Check that the answer cites the current policy and handles missing purchase dates.

## Production safeguards and monitoring

- **Speed** — stream answers, use smaller models for easy steps, cache.
- **Cost** — shorter prompts, fewer tokens, cheaper models where possible.
- **Safety** — remove personal data, filter harmful content, check permissions on retrieved documents.
- **Reliability** — retries, fallback models, timeouts, validate outputs.
- **Prompt injection** — text in a document or web page tries to give the model new instructions. Treat outside text as data, limit tool permissions.

> **Example** Compare answer quality, response time and cost before switching models. Track how often the assistant cannot find a reliable source.

## Retrieval in Spring AI

```java
String answer = chatClient.prompt()
    .user(question)
    .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())   // adds RAG
    .call().content();
```

> **Example** A Java support service retrieves a matching help article from the configured vector store before generating a reply.
