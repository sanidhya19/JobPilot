from config.settings import settings


def generate(prompt: str, max_tokens: int = 1000) -> str:
    provider = settings.llm_provider.lower()

    if provider == "groq":
        return _groq(prompt, max_tokens)
    elif provider == "anthropic":
        return _anthropic(prompt, max_tokens)
    elif provider == "openai":
        return _openai(prompt, max_tokens)
    elif provider == "gemini":
        return _gemini(prompt, max_tokens)
    elif provider == "ollama":
        return _ollama(prompt, max_tokens)
    else:
        raise ValueError(f"Unknown LLM provider: {provider}. Choose from: groq, anthropic, openai, gemini, ollama")


def _groq(prompt: str, max_tokens: int) -> str:
    from groq import Groq
    client = Groq(api_key=settings.llm_api_key)
    response = client.chat.completions.create(
        model=settings.llm_model,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=max_tokens,
        temperature=0.1,
    )
    return response.choices[0].message.content.strip()


def _anthropic(prompt: str, max_tokens: int) -> str:
    import anthropic
    client = anthropic.Anthropic(api_key=settings.llm_api_key)
    message = client.messages.create(
        model=settings.llm_model,
        max_tokens=max_tokens,
        messages=[{"role": "user", "content": prompt}],
    )
    return message.content[0].text.strip()


def _openai(prompt: str, max_tokens: int) -> str:
    from openai import OpenAI
    client = OpenAI(api_key=settings.llm_api_key)
    response = client.chat.completions.create(
        model=settings.llm_model,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=max_tokens,
        temperature=0.1,
    )
    return response.choices[0].message.content.strip()


def _gemini(prompt: str, max_tokens: int) -> str:
    import google.generativeai as genai
    genai.configure(api_key=settings.llm_api_key)
    model = genai.GenerativeModel(settings.llm_model)
    response = model.generate_content(prompt)
    return response.text.strip()


def _ollama(prompt: str, max_tokens: int) -> str:
    import httpx
    response = httpx.post(
        f"{settings.ollama_base_url}/api/generate",
        json={"model": settings.llm_model, "prompt": prompt, "stream": False},
        timeout=120,
    )
    return response.json()["response"].strip()