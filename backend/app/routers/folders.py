from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas.note import FolderCreate, FolderResponse
from backend.app.services.note_service import NoteService

router = APIRouter(prefix="/api/folders", tags=["Folders"])

@router.get("", response_model=List[FolderResponse])
def get_folders(db: Session = Depends(get_db)):
    return NoteService.get_folders(db)

@router.post("", response_model=FolderResponse, status_code=status.HTTP_201_CREATED)
def create_folder(folder_in: FolderCreate, db: Session = Depends(get_db)):
    return NoteService.create_folder(db, folder_in)

@router.delete("/{folder_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_folder(folder_id: str, db: Session = Depends(get_db)):
    deleted = NoteService.delete_folder(db, folder_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Folder not found")
    return None
