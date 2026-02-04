import httpx
import json
from typing import Dict, Any, List
from ..config import settings
import logging

logger = logging.getLogger(__name__)


class LLMService:
    """Service for interacting with LLM providers (Groq primary, Ollama fallback)"""

    def __init__(self):
        self.groq_api_key = settings.GROQ_API_KEY
        self.groq_model = settings.GROQ_MODEL
        self.ollama_base_url = settings.OLLAMA_BASE_URL
        self.ollama_model = settings.OLLAMA_MODEL

    async def parse_resume_text(self, resume_text: str) -> Dict[str, Any]:
        """
        Parse resume text using LLM with structured output
        Returns parsed data as dictionary
        """
        prompt = self._build_resume_parsing_prompt(resume_text)

        # Try Groq first
        if self.groq_api_key:
            try:
                result = await self._call_groq(prompt)
                return result
            except Exception as e:
                logger.error(f"Groq API failed: {e}, falling back to Ollama")

        # Fallback to Ollama
        try:
            result = await self._call_ollama(prompt)
            return result
        except Exception as e:
            logger.error(f"Ollama API failed: {e}")
            raise Exception("All LLM providers failed")

    async def analyze_job_description(
        self, title: str, description: str
    ) -> Dict[str, Any]:
        """
        Analyze job description to extract requirements and quality score
        """
        prompt = self._build_job_analysis_prompt(title, description)

        # Try Groq first
        if self.groq_api_key:
            try:
                result = await self._call_groq(prompt)
                return result
            except Exception as e:
                logger.error(f"Groq API failed: {e}, falling back to Ollama")

        # Fallback to Ollama
        try:
            result = await self._call_ollama(prompt)
            return result
        except Exception as e:
            logger.error(f"Ollama API failed: {e}")
            raise Exception("All LLM providers failed")

    def _build_resume_parsing_prompt(self, resume_text: str) -> str:
        """Build structured prompt for resume parsing"""
        return f"""You are a resume parser. Extract structured information from the following resume text.

IMPORTANT: Respond ONLY with valid JSON. Do not include any explanation or text outside the JSON object.

Required JSON structure:
{{
  "contact": {{
    "name": "Full Name",
    "email": "email@example.com",
    "phone": "+1234567890"
  }},
  "skills": [
    {{
      "name": "Skill name as written",
      "evidence": "Brief context where skill was mentioned"
    }}
  ],
  "experience": [
    {{
      "company": "Company Name",
      "role": "Job Title",
      "duration": "Jan 2020 - Present",
      "description": "Brief description of role"
    }}
  ],
  "projects": [
    {{
      "title": "Project Name",
      "technologies": ["Tech1", "Tech2"],
      "description": "Project description"
    }}
  ],
  "education": [
    {{
      "degree": "Degree Type",
      "institution": "University Name",
      "year": "2020"
    }}
  ],
  "certifications": [
    {{
      "name": "Certification Name",
      "issuer": "Issuing Organization",
      "year": "2021"
    }}
  ]
}}

If a field is not found in the resume, use null for objects or [] for arrays.

Resume Text:
{resume_text}

JSON Response:"""

    def _build_job_analysis_prompt(self, title: str, description: str) -> str:
        """Build structured prompt for job analysis"""
        return f"""You are a job description analyzer. Extract requirements and evaluate quality.

Job Title: {title}
Description: {description}

Return JSON with this exact structure:
{{
  "requirements": {{
    "required_skills": [
      {{"name": "Python", "years_preferred": 3}}
    ],
    "preferred_skills": [
      {{"name": "Docker"}}
    ],
    "education": {{
      "level": "bachelor",
      "field": "Computer Science"
    }},
    "experience_years": {{
      "min": 2,
      "max": 5
    }}
  }},
  "quality_issues": [
    {{
      "type": "missing_salary",
      "message": "Salary range not specified",
      "severity": "high"
    }}
  ],
  "quality_score": 75
}}

Quality scoring rules (0-100):
- Start with 100 points
- Deduct 20 points if no salary range
- Deduct 15 points for vague requirements
- Deduct 10 points for missing location or work type
- Deduct 10 points for unrealistic skill combinations
- Deduct 15 points if >10 required skills
- Deduct 10 points if no experience level specified

Red flag detection:
- "rockstar", "ninja", "guru" (-10 points)
- "unpaid", "volunteer" (-15 points)
- Discriminatory language (-20 points)

JSON Response:"""

    async def _call_groq(self, prompt: str) -> Dict[str, Any]:
        """Call Groq API"""
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.groq_api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": self.groq_model,
                    "messages": [
                        {
                            "role": "system",
                            "content": "You are a precise parser that outputs only valid JSON.",
                        },
                        {"role": "user", "content": prompt},
                    ],
                    "temperature": 0.1,
                    "max_tokens": 4000,
                },
            )
            response.raise_for_status()
            result = response.json()
            content = result["choices"][0]["message"]["content"]
            return self._parse_llm_response(content)

    async def _call_ollama(self, prompt: str) -> Dict[str, Any]:
        """Call Ollama API"""
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{self.ollama_base_url}/api/generate",
                json={
                    "model": self.ollama_model,
                    "prompt": prompt,
                    "stream": False,
                    "format": "json",
                },
            )
            response.raise_for_status()
            result = response.json()
            content = result["response"]
            return self._parse_llm_response(content)

    def _parse_llm_response(self, content: str) -> Dict[str, Any]:
        """Parse and validate LLM JSON response"""
        # Remove markdown code blocks if present
        content = content.strip()
        if content.startswith("```json"):
            content = content[7:]
        if content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        content = content.strip()

        try:
            parsed = json.loads(content)
            return parsed
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse LLM response as JSON: {e}")
            raise ValueError("LLM did not return valid JSON")
