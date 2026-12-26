from typing import Optional, List
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import or_
from backend.app.models.note import Note, Folder
from backend.app.schemas.note import NoteCreate, NoteUpdate, FolderCreate

def utc_now():
    return datetime.now(timezone.utc)

class NoteService:
    @staticmethod
    def get_folders(db: Session) -> List[Folder]:
        folders = db.query(Folder).order_by(Folder.name.asc()).all()
        for folder in folders:
            folder.notes_count = db.query(Note).filter(
                Note.folder_id == folder.id,
                Note.is_deleted == False
            ).count()
        return folders

    @staticmethod
    def create_folder(db: Session, folder_in: FolderCreate) -> Folder:
        existing = db.query(Folder).filter(Folder.name.ilike(folder_in.name.strip())).first()
        if existing:
            return existing
        folder = Folder(
            name=folder_in.name.strip(),
            color=folder_in.color or "#6366f1",
            icon=folder_in.icon or "folder"
        )
        db.add(folder)
        db.commit()
        db.refresh(folder)
        folder.notes_count = 0
        return folder

    @staticmethod
    def delete_folder(db: Session, folder_id: str) -> bool:
        folder = db.query(Folder).filter(Folder.id == folder_id).first()
        if not folder:
            return False
        db.query(Note).filter(Note.folder_id == folder_id).update({"folder_id": None})
        db.delete(folder)
        db.commit()
        return True

    @staticmethod
    def create_note(db: Session, note_in: NoteCreate) -> Note:
        now = utc_now()
        note = Note(
            title=note_in.title.strip() if note_in.title and note_in.title.strip() else "Untitled Note",
            content=note_in.content or "",
            folder_id=note_in.folder_id,
            tags=note_in.tags or [],
            is_pinned=note_in.is_pinned or False,
            is_favorite=note_in.is_favorite or False,
            is_deleted=False,
            created_at=now,
            updated_at=now
        )
        db.add(note)
        db.commit()
        db.refresh(note)
        return note

    @staticmethod
    def get_notes(
        db: Session,
        q: Optional[str] = None,
        folder_id: Optional[str] = None,
        tag: Optional[str] = None,
        is_pinned: Optional[bool] = None,
        is_favorite: Optional[bool] = None,
        is_deleted: bool = False
    ) -> List[Note]:
        query = db.query(Note).filter(Note.is_deleted == is_deleted)

        if folder_id:
            query = query.filter(Note.folder_id == folder_id)

        if is_pinned is not None:
            query = query.filter(Note.is_pinned == is_pinned)

        if is_favorite is not None:
            query = query.filter(Note.is_favorite == is_favorite)

        if q and q.strip():
            search = f"%{q.strip()}%"
            query = query.filter(
                or_(
                    Note.title.ilike(search),
                    Note.content.ilike(search)
                )
            )

        notes = query.order_by(Note.is_pinned.desc(), Note.updated_at.desc()).all()

        if tag and tag.strip():
            t = tag.strip().lower()
            notes = [n for n in notes if n.tags and any(t == str(tag_item).lower() for tag_item in n.tags)]

        return notes

    @staticmethod
    def get_note_by_id(db: Session, note_id: str) -> Optional[Note]:
        return db.query(Note).filter(Note.id == note_id).first()

    @staticmethod
    def update_note(db: Session, note_id: str, note_update: NoteUpdate) -> Optional[Note]:
        note = db.query(Note).filter(Note.id == note_id).first()
        if not note:
            return None

        update_data = note_update.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            if key == "title" and value is not None:
                setattr(note, key, value.strip() or "Untitled Note")
            else:
                setattr(note, key, value)

        note.updated_at = utc_now()
        db.commit()
        db.refresh(note)
        return note

    @staticmethod
    def soft_delete_note(db: Session, note_id: str) -> bool:
        note = db.query(Note).filter(Note.id == note_id).first()
        if not note:
            return False
        note.is_deleted = True
        note.deleted_at = utc_now()
        db.commit()
        return True

    @staticmethod
    def restore_note(db: Session, note_id: str) -> Optional[Note]:
        note = db.query(Note).filter(Note.id == note_id).first()
        if not note:
            return None
        note.is_deleted = False
        note.deleted_at = None
        note.updated_at = utc_now()
        db.commit()
        db.refresh(note)
        return note

    @staticmethod
    def purge_note(db: Session, note_id: str) -> bool:
        note = db.query(Note).filter(Note.id == note_id).first()
        if not note:
            return False
        db.delete(note)
        db.commit()
        return True

    @staticmethod
    def get_all_tags(db: Session) -> List[str]:
        notes = db.query(Note.tags).filter(Note.is_deleted == False).all()
        unique_tags = set()
        for (tags_list,) in notes:
            if tags_list and isinstance(tags_list, list):
                for t in tags_list:
                    if t and isinstance(t, str):
                        unique_tags.add(t.strip())
        return sorted(list(unique_tags))
