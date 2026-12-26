from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class FolderBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    color: Optional[str] = "#6366f1"
    icon: Optional[str] = "folder"

class FolderCreate(FolderBase):
    pass

class FolderResponse(FolderBase):
    id: str
    created_at: datetime
    notes_count: Optional[int] = 0

    model_config = ConfigDict(from_attributes=True)


class NoteBase(BaseModel):
    title: str = Field(..., max_length=255)
    content: str = ""
    folder_id: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    is_pinned: bool = False
    is_favorite: bool = False
    is_archived: bool = False

class NoteCreate(BaseModel):
    title: Optional[str] = "Untitled Note"
    content: Optional[str] = ""
    folder_id: Optional[str] = None
    tags: Optional[List[str]] = Field(default_factory=list)
    is_pinned: Optional[bool] = False
    is_favorite: Optional[bool] = False

class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    folder_id: Optional[str] = None
    tags: Optional[List[str]] = None
    is_pinned: Optional[bool] = None
    is_favorite: Optional[bool] = None
    is_archived: Optional[bool] = None

class NoteResponse(NoteBase):
    id: str
    is_deleted: bool
    deleted_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    folder: Optional[FolderResponse] = None

    model_config = ConfigDict(from_attributes=True)

class NoteSummary(BaseModel):
    id: str
    title: str
    snippet: str
    folder_id: Optional[str] = None
    folder_name: Optional[str] = None
    folder_color: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    is_pinned: bool
    is_favorite: bool
    is_deleted: bool
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
