import json
import re
import time
from src.services.llm import generate
from src.utils.logger import log


def _strip_latex(source: str) -> str:
    source = re.sub(r'\\[a-zA-Z]+\*?(\[.*?\])?(\{.*?\})?', ' ', source)
    source = re.sub(r'[{}\\]', ' ', source)
    source = re.sub(r'\s+', ' ', source)
    return source.strip()


def score_job(title: str, description: str, resume_source: str) -> tuple[float, list]:
    resume_text = _strip_latex(resume_source)

    prompt = f"""You are an expert recruiter scoring how well a candidate's resume matches a job.

JOB TITLE: {title}
JOB DESCRIPTION:
{description[:2500]}

CANDIDATE RESUME:
{resume_text[:2500]}

Score the match from 0-100 using these criteria:
- 0-30: Wrong field or major skill gaps
- 31-59: Related field but missing key requirements  
- 60-79: Good fit, minor gaps
- 80-100: Strong fit, meets most or all requirements

Give 3 specific reasons referencing actual skills or experience from the resume and job description.

Respond ONLY with valid JSON, no markdown, no preamble:
{{"score": <integer 0-100>, "reasons": ["reason1", "reason2", "reason3"]}}"""

    try:
        response = generate(prompt, max_tokens=300)
        text = response[response.find("{"):response.rfind("}") + 1]
        result = json.loads(text)
        score = max(0.0, min(100.0, float(result["score"])))
        return score, result.get("reasons", [])
    except Exception as e:
        log("matcher", "err", f"Scoring failed for '{title}': {e}")
        return 0.0, []