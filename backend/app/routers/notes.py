from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas.note import NoteCreate, NoteUpdate, NoteResponse
from backend.app.services.note_service import NoteService

router = APIRouter(prefix="/api/notes", tags=["Notes"])

@router.get("", response_model=List[NoteResponse])
def get_notes(
    q: Optional[str] = Query(None, description="Search keyword in title or content"),
    folder_id: Optional[str] = Query(None, description="Filter by folder ID"),
    tag: Optional[str] = Query(None, description="Filter by tag"),
    is_pinned: Optional[bool] = Query(None, description="Filter pinned notes"),
    is_favorite: Optional[bool] = Query(None, description="Filter favorite notes"),
    is_deleted: bool = Query(False, description="Filter deleted notes in trash"),
    db: Session = Depends(get_db)
):
    return NoteService.get_notes(
        db=db,
        q=q,
        folder_id=folder_id,
        tag=tag,
        is_pinned=is_pinned,
        is_favorite=is_favorite,
        is_deleted=is_deleted
    )

@router.get("/tags/all", response_model=List[str])
def get_all_tags(db: Session = Depends(get_db)):
    return NoteService.get_all_tags(db)

@router.post("", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
def create_note(note_in: NoteCreate, db: Session = Depends(get_db)):
    return NoteService.create_note(db, note_in)

@router.get("/{note_id}", response_model=NoteResponse)
def get_note(note_id: str, db: Session = Depends(get_db)):
    note = NoteService.get_note_by_id(db, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note

@router.put("/{note_id}", response_model=NoteResponse)
def update_note(note_id: str, note_update: NoteUpdate, db: Session = Depends(get_db)):
    note = NoteService.update_note(db, note_id, note_update)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note

@router.delete("/{note_id}", status_code=status.HTTP_200_OK)
def delete_note(
    note_id: str,
    permanent: bool = Query(False, description="Permanently purge instead of moving to trash"),
    db: Session = Depends(get_db)
):
    if permanent:
        success = NoteService.purge_note(db, note_id)
    else:
        success = NoteService.soft_delete_note(db, note_id)

    if not success:
        raise HTTPException(status_code=404, detail="Note not found")
    return {"message": "Note deleted successfully", "permanent": permanent}

@router.post("/{note_id}/restore", response_model=NoteResponse)
def restore_note(note_id: str, db: Session = Depends(get_db)):
    note = NoteService.restore_note(db, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found or could not be restored")
    return note
