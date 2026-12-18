from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class Diagnosis(BaseModel):
    model_config = ConfigDict(extra="forbid")

    is_plant_photo: bool
    crop: str = Field(max_length=160)
    likely_problem: str = Field(max_length=240)
    confidence: Literal["low", "medium", "high"]
    what_i_see: list[str] = Field(max_length=6)
    other_possibilities: list[str] = Field(max_length=2)
    low_cost_actions: list[str] = Field(max_length=6)
    prevention: list[str] = Field(max_length=6)
    see_expert_if: list[str] = Field(max_length=6)
    retake_tips: list[str] = Field(max_length=6)
    spoken_summary: str = Field(max_length=900)
