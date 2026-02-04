from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from ..models.match import Match
from ..models.resume import Resume
from ..models.job import Job, ExperienceLevel
from ..schemas.match import MatchBreakdown, SkillBreakdown, ExperienceBreakdown, EducationBreakdown
import logging

logger = logging.getLogger(__name__)


class MatchService:
    def __init__(self, db: Session):
        self.db = db

    def calculate_match(self, resume_id: int, job_id: int) -> Match:
        """Calculate match score between resume and job"""
        # Get resume and job
        resume = self.db.query(Resume).filter(Resume.id == resume_id).first()
        job = self.db.query(Job).filter(Job.id == job_id).first()

        if not resume:
            raise ValueError("Resume not found")
        if not job:
            raise ValueError("Job not found")

        # Check if match already exists
        existing_match = (
            self.db.query(Match)
            .filter(Match.resume_id == resume_id, Match.job_id == job_id)
            .first()
        )
        if existing_match:
            return existing_match

        # Calculate score and breakdown
        score, breakdown = self._compute_match_score(resume, job)

        # Create match record
        match = Match(
            resume_id=resume_id,
            job_id=job_id,
            score=score,
            breakdown=breakdown.dict() if breakdown else None,
        )
        self.db.add(match)
        self.db.commit()
        self.db.refresh(match)

        logger.info(f"Match calculated: resume {resume_id} <-> job {job_id} = {score}")
        return match

    def get_match_by_id(self, match_id: int) -> Optional[Match]:
        """Get match by ID"""
        return self.db.query(Match).filter(Match.id == match_id).first()

    def get_resume_matches(self, resume_id: int) -> List[Match]:
        """Get all matches for a resume, ordered by score"""
        return (
            self.db.query(Match)
            .filter(Match.resume_id == resume_id)
            .order_by(Match.score.desc())
            .all()
        )

    def get_job_matches(self, job_id: int) -> List[Match]:
        """Get all matches for a job, ordered by score"""
        return (
            self.db.query(Match)
            .filter(Match.job_id == job_id)
            .order_by(Match.score.desc())
            .all()
        )

    def _compute_match_score(self, resume: Resume, job: Job) -> tuple[int, MatchBreakdown]:
        """Core matching logic"""
        if not resume.parsed_data or not job.extracted_requirements:
            return 0, MatchBreakdown()

        score = 50  # Base score for having a resume
        breakdown = MatchBreakdown()

        # 1. Skill Matching (40 points max)
        skill_score, skill_breakdown = self._calculate_skill_score(
            resume.parsed_data.get("skills", []),
            job.extracted_requirements.get("required_skills", []),
            job.extracted_requirements.get("preferred_skills", []),
        )
        score += skill_score
        breakdown.skills = skill_breakdown

        # 2. Experience Level Matching (10 points)
        exp_score, exp_breakdown = self._calculate_experience_score(
            resume.parsed_data.get("experience", []),
            job.experience_level,
            job.extracted_requirements.get("experience_years"),
        )
        score += exp_score
        breakdown.experience = exp_breakdown

        # 3. Education Matching (5 points)
        edu_score, edu_breakdown = self._calculate_education_score(
            resume.parsed_data.get("education", []),
            job.extracted_requirements.get("education"),
        )
        score += edu_score
        breakdown.education = edu_breakdown

        # Clamp score between 0-100
        score = max(0, min(100, score))

        return score, breakdown

    def _calculate_skill_score(
        self, resume_skills: List[Dict], required_skills: List[Dict], preferred_skills: List[Dict]
    ) -> tuple[int, SkillBreakdown]:
        """Calculate skill matching score"""
        score = 0
        breakdown = SkillBreakdown()
        score_details = []

        # Normalize resume skills for matching
        resume_skill_names = {skill.get("normalized", skill.get("name", "")).lower() for skill in resume_skills}

        # Required skills (+5 each, max 20)
        for req_skill in required_skills:
            skill_name = req_skill.get("name", "").lower()
            years_preferred = req_skill.get("years_preferred", 0)

            if skill_name in resume_skill_names:
                # Find matching skill in resume for experience
                matching_skill = next(
                    (s for s in resume_skills if s.get("normalized", s.get("name", "")).lower() == skill_name),
                    None,
                )
                years = matching_skill.get("years", 0) if matching_skill else 0

                points = 5
                # Bonus for experience (max 10 points total for experience)
                if years >= years_preferred:
                    exp_bonus = min(years - years_preferred, 2) * 2
                    points += exp_bonus

                score += points
                breakdown.required_matched.append(req_skill["name"])
                score_details.append({
                    "skill": req_skill["name"],
                    "points": points,
                    "reason": f"{years} years experience" + (f" ({exp_bonus} bonus)" if exp_bonus > 0 else ""),
                })
            else:
                score -= 5
                breakdown.required_missing.append(req_skill["name"])
                score_details.append({
                    "skill": f"Missing {req_skill['name']}",
                    "points": -5,
                    "reason": "Required but not found",
                })

        # Preferred skills (+3 each, max 15)
        for pref_skill in preferred_skills:
            skill_name = pref_skill.get("name", "").lower()
            if skill_name in resume_skill_names:
                score += 3
                breakdown.preferred_matched.append(pref_skill["name"])
                score_details.append({
                    "skill": pref_skill["name"],
                    "points": 3,
                    "reason": "Preferred skill matched",
                })

        # Clamp skill score between -50 and 40
        score = max(-50, min(40, score))
        breakdown.score_details = score_details

        return score, breakdown

    def _calculate_experience_score(
        self, resume_experience: List[Dict], job_level: str, job_exp_years: Dict
    ) -> tuple[int, ExperienceBreakdown]:
        """Calculate experience level matching score"""
        if not job_level:
            return 0, ExperienceBreakdown(level_match=False, points=0, reason="Job level not specified")

        # Infer candidate experience level from resume
        total_years = sum(exp.get("years", 0) for exp in resume_experience)
        candidate_level = self._infer_experience_level(total_years)

        level_hierarchy = ["entry", "mid", "senior", "executive"]
        try:
            candidate_idx = level_hierarchy.index(candidate_level)
            job_idx = level_hierarchy.index(job_level)
        except ValueError:
            return 0, ExperienceBreakdown(level_match=False, points=0, reason="Invalid experience level")

        # Allow flexibility: candidate can be 1 level below or equal
        if candidate_idx >= job_idx - 1:
            return 10, ExperienceBreakdown(level_match=True, points=10)
        else:
            return 0, ExperienceBreakdown(
                level_match=False, points=0, reason="Experience level too low"
            )

    def _calculate_education_score(
        self, resume_education: List[Dict], job_education: Dict
    ) -> tuple[int, EducationBreakdown]:
        """Calculate education matching score"""
        if not job_education:
            return 0, EducationBreakdown(degree_match=False, field_match=False, points=0)

        points = 0
        degree_match = False
        field_match = False

        # Check if candidate has any education
        if not resume_education:
            return 0, EducationBreakdown(degree_match=False, field_match=False, points=0)

        # Simplified education matching
        job_degree = job_education.get("level", "").lower()
        job_field = job_education.get("field", "").lower()

        # Degree level match (+3 points)
        if job_degree and any(job_degree in edu.get("degree", "").lower() for edu in resume_education):
            points += 3
            degree_match = True

        # Field relevance (+2 points)
        if job_field and any(job_field in edu.get("degree", "").lower() for edu in resume_education):
            points += 2
            field_match = True

        return points, EducationBreakdown(degree_match=degree_match, field_match=field_match, points=points)

    def _infer_experience_level(self, total_years: int) -> str:
        """Infer experience level from total years"""
        if total_years >= 8:
            return "senior"
        elif total_years >= 3:
            return "mid"
        else:
            return "entry"
