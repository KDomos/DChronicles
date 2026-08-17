from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import uuid
import logging
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Literal

from fastapi import FastAPI, APIRouter, Depends, HTTPException, Request, Response, UploadFile, File, Query, Header
from starlette.middleware.cors import CORSMiddleware
from starlette.responses import Response as StarletteResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict

from storage import init_storage, put_object, get_object

# ---------------- Setup ----------------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

APP_NAME = os.environ.get("APP_NAME", "district-chronicle")
JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGORITHM = "HS256"
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@site.com")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "admin123")

app = FastAPI(title="District Chronicle API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

# ---------------- Auth Helpers ----------------

def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False

def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ---------------- Models ----------------

def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()

def slugify(text: str) -> str:
    import re
    s = re.sub(r"[^a-zA-Z0-9\s-]", "", text or "").strip().lower()
    s = re.sub(r"[\s-]+", "-", s)
    return s[:80] or uuid.uuid4().hex[:10]

class LoginInput(BaseModel):
    email: EmailStr
    password: str

class PostIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    title: str
    excerpt: Optional[str] = ""
    body: str
    category: Optional[str] = ""
    tags: List[str] = []
    cover_image: Optional[str] = None
    status: Literal["draft", "published", "scheduled"] = "draft"
    publish_at: Optional[str] = None  # ISO datetime string
    kind: Literal["blog", "gossip"] = "blog"

class CommentIn(BaseModel):
    author_name: str
    author_email: Optional[str] = ""
    body: str

class ReactionIn(BaseModel):
    kind: Literal["like", "love", "wow", "sad", "angry"] = "like"

class ContactIn(BaseModel):
    name: str
    email: EmailStr
    subject: Optional[str] = ""
    message: str

class AlbumIn(BaseModel):
    title: str
    description: Optional[str] = ""
    cover_image: Optional[str] = None

class GalleryImageIn(BaseModel):
    url: str
    caption: Optional[str] = ""

class PortfolioIn(BaseModel):
    name: str = ""
    tagline: str = ""
    bio: str = ""
    profile_image: Optional[str] = None
    skills: List[str] = []
    projects: List[dict] = []  # {title, description, url, image}
    links: List[dict] = []      # {label, url}

class SettingsIn(BaseModel):
    site_title: str = "District Chronicle"
    site_tagline: str = ""
    about_content: str = ""
    contact_email: str = ""
    whatsapp_number: str = ""
    ad_header: str = ""
    ad_sidebar: str = ""
    ad_footer: str = ""


# ---------------- Auth endpoints ----------------

@api_router.post("/auth/login")
async def login(data: LoginInput, response: Response):
    email = data.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], user["email"])
    response.set_cookie(
        key="access_token", value=token, httponly=True, secure=True,
        samesite="none", max_age=604800, path="/",
    )
    return {"id": user["id"], "email": user["email"], "name": user.get("name", "Admin"), "token": token}

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}

@api_router.get("/auth/me")
async def me(admin=Depends(get_current_admin)):
    return admin


# ---------------- Upload endpoints ----------------

@api_router.post("/upload")
async def upload_image(file: UploadFile = File(...), admin=Depends(get_current_admin)):
    ext = (file.filename or "").rsplit(".", 1)[-1].lower() or "bin"
    if ext not in {"jpg", "jpeg", "png", "gif", "webp"}:
        raise HTTPException(status_code=400, detail="Unsupported file type")
    path = f"{APP_NAME}/uploads/{admin['id']}/{uuid.uuid4()}.{ext}"
    data = await file.read()
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Max 10MB per image")
    content_type = file.content_type or f"image/{'jpeg' if ext in ('jpg', 'jpeg') else ext}"
    result = put_object(path, data, content_type)
    doc = {
        "id": str(uuid.uuid4()),
        "storage_path": result["path"],
        "original_filename": file.filename,
        "content_type": content_type,
        "size": result.get("size", len(data)),
        "created_at": now_iso(),
        "is_deleted": False,
    }
    await db.files.insert_one(doc)
    return {"path": result["path"], "url": f"/api/files/{result['path']}"}

@api_router.get("/files/{path:path}")
async def download_file(path: str):
    record = await db.files.find_one({"storage_path": path, "is_deleted": False})
    if not record:
        raise HTTPException(status_code=404, detail="File not found")
    data, content_type = get_object(path)
    return StarletteResponse(content=data, media_type=record.get("content_type", content_type))


# ---------------- Posts (blog + gossip) ----------------

def _clean_post(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc

@api_router.get("/posts")
async def list_posts(
    kind: Optional[str] = Query(None),
    status: Optional[str] = Query("published"),
    category: Optional[str] = Query(None),
    tag: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    skip: int = Query(0, ge=0),
):
    query = {}
    if kind:
        query["kind"] = kind
    if status:
        query["status"] = status
    if category:
        query["category"] = category
    if tag:
        query["tags"] = tag
    cursor = db.posts.find(query, {"_id": 0}).sort("publish_at", -1).skip(skip).limit(limit)
    items = await cursor.to_list(length=limit)
    return items

@api_router.get("/posts/admin/list")
async def admin_list_posts(kind: Optional[str] = Query(None), admin=Depends(get_current_admin)):
    query = {}
    if kind:
        query["kind"] = kind
    cursor = db.posts.find(query, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(length=500)

@api_router.get("/posts/{id_or_slug}")
async def get_post(id_or_slug: str):
    doc = await db.posts.find_one({"$or": [{"id": id_or_slug}, {"slug": id_or_slug}]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Post not found")
    # increment views
    await db.posts.update_one({"id": doc["id"]}, {"$inc": {"views": 1}})
    doc["views"] = doc.get("views", 0) + 1
    return doc

@api_router.post("/posts")
async def create_post(data: PostIn, admin=Depends(get_current_admin)):
    now = now_iso()
    post_id = str(uuid.uuid4())
    base_slug = slugify(data.title)
    slug = base_slug
    n = 1
    while await db.posts.find_one({"slug": slug}):
        n += 1
        slug = f"{base_slug}-{n}"
    publish_at = data.publish_at or now
    doc = {
        "id": post_id,
        "slug": slug,
        "title": data.title,
        "excerpt": data.excerpt,
        "body": data.body,
        "category": data.category,
        "tags": data.tags,
        "cover_image": data.cover_image,
        "status": data.status,
        "publish_at": publish_at,
        "kind": data.kind,
        "author_id": admin["id"],
        "views": 0,
        "created_at": now,
        "updated_at": now,
    }
    await db.posts.insert_one(doc)
    return _clean_post(doc)

@api_router.put("/posts/{post_id}")
async def update_post(post_id: str, data: PostIn, admin=Depends(get_current_admin)):
    existing = await db.posts.find_one({"id": post_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Post not found")
    update = data.model_dump()
    update["updated_at"] = now_iso()
    if update["title"] and update["title"] != existing["title"]:
        base = slugify(update["title"])
        slug = base
        n = 1
        while await db.posts.find_one({"slug": slug, "id": {"$ne": post_id}}):
            n += 1
            slug = f"{base}-{n}"
        update["slug"] = slug
    if not update.get("publish_at"):
        update["publish_at"] = existing.get("publish_at") or now_iso()
    await db.posts.update_one({"id": post_id}, {"$set": update})
    doc = await db.posts.find_one({"id": post_id}, {"_id": 0})
    return doc

@api_router.delete("/posts/{post_id}")
async def delete_post(post_id: str, admin=Depends(get_current_admin)):
    res = await db.posts.delete_one({"id": post_id})
    await db.comments.delete_many({"post_id": post_id})
    await db.reactions.delete_many({"post_id": post_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"ok": True}


# ---------------- Comments & Reactions ----------------

@api_router.get("/posts/{post_id}/comments")
async def list_comments(post_id: str):
    cursor = db.comments.find({"post_id": post_id, "approved": True}, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(length=500)

@api_router.post("/posts/{post_id}/comments")
async def add_comment(post_id: str, data: CommentIn):
    post = await db.posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    doc = {
        "id": str(uuid.uuid4()),
        "post_id": post_id,
        "post_title": post["title"],
        "author_name": data.author_name.strip()[:80],
        "author_email": (data.author_email or "").strip()[:120],
        "body": data.body.strip()[:2000],
        "approved": True,
        "created_at": now_iso(),
    }
    await db.comments.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.get("/comments")
async def admin_list_comments(admin=Depends(get_current_admin)):
    cursor = db.comments.find({}, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(length=500)

@api_router.delete("/comments/{comment_id}")
async def delete_comment(comment_id: str, admin=Depends(get_current_admin)):
    res = await db.comments.delete_one({"id": comment_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Comment not found")
    return {"ok": True}

@api_router.patch("/comments/{comment_id}/approve")
async def approve_comment(comment_id: str, approved: bool = True, admin=Depends(get_current_admin)):
    await db.comments.update_one({"id": comment_id}, {"$set": {"approved": approved}})
    return {"ok": True}

@api_router.post("/posts/{post_id}/reactions")
async def add_reaction(post_id: str, data: ReactionIn):
    post = await db.posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    await db.posts.update_one({"id": post_id}, {"$inc": {f"reactions.{data.kind}": 1}})
    updated = await db.posts.find_one({"id": post_id}, {"reactions": 1, "_id": 0})
    return updated.get("reactions", {})


# ---------------- Gallery ----------------

@api_router.get("/albums")
async def list_albums():
    cursor = db.albums.find({}, {"_id": 0}).sort("created_at", -1)
    albums = await cursor.to_list(length=200)
    for a in albums:
        count = await db.gallery_images.count_documents({"album_id": a["id"]})
        a["image_count"] = count
    return albums

@api_router.get("/albums/{album_id}")
async def get_album(album_id: str):
    album = await db.albums.find_one({"id": album_id}, {"_id": 0})
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    images = await db.gallery_images.find({"album_id": album_id}, {"_id": 0}).sort("created_at", 1).to_list(length=500)
    album["images"] = images
    return album

@api_router.post("/albums")
async def create_album(data: AlbumIn, admin=Depends(get_current_admin)):
    doc = {
        "id": str(uuid.uuid4()),
        "title": data.title,
        "description": data.description,
        "cover_image": data.cover_image,
        "created_at": now_iso(),
    }
    await db.albums.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.put("/albums/{album_id}")
async def update_album(album_id: str, data: AlbumIn, admin=Depends(get_current_admin)):
    await db.albums.update_one({"id": album_id}, {"$set": data.model_dump()})
    return await db.albums.find_one({"id": album_id}, {"_id": 0})

@api_router.delete("/albums/{album_id}")
async def delete_album(album_id: str, admin=Depends(get_current_admin)):
    await db.albums.delete_one({"id": album_id})
    await db.gallery_images.delete_many({"album_id": album_id})
    return {"ok": True}

@api_router.post("/albums/{album_id}/images")
async def add_image_to_album(album_id: str, data: GalleryImageIn, admin=Depends(get_current_admin)):
    album = await db.albums.find_one({"id": album_id})
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    doc = {
        "id": str(uuid.uuid4()),
        "album_id": album_id,
        "url": data.url,
        "caption": data.caption,
        "created_at": now_iso(),
    }
    await db.gallery_images.insert_one(doc)
    if not album.get("cover_image"):
        await db.albums.update_one({"id": album_id}, {"$set": {"cover_image": data.url}})
    doc.pop("_id", None)
    return doc

@api_router.delete("/gallery-images/{image_id}")
async def delete_gallery_image(image_id: str, admin=Depends(get_current_admin)):
    await db.gallery_images.delete_one({"id": image_id})
    return {"ok": True}


# ---------------- Portfolio ----------------

@api_router.get("/portfolio")
async def get_portfolio():
    doc = await db.portfolio.find_one({"id": "singleton"}, {"_id": 0})
    if not doc:
        doc = {
            "id": "singleton",
            "name": "Your Name",
            "tagline": "Writer & Local Chronicler",
            "bio": "Update your bio from the admin dashboard.",
            "profile_image": None,
            "skills": [],
            "projects": [],
            "links": [],
        }
    return doc

@api_router.put("/portfolio")
async def update_portfolio(data: PortfolioIn, admin=Depends(get_current_admin)):
    payload = data.model_dump()
    payload["id"] = "singleton"
    payload["updated_at"] = now_iso()
    await db.portfolio.update_one({"id": "singleton"}, {"$set": payload}, upsert=True)
    return payload


# ---------------- Settings ----------------

@api_router.get("/settings")
async def get_settings():
    doc = await db.settings.find_one({"id": "singleton"}, {"_id": 0})
    if not doc:
        doc = SettingsIn().model_dump()
        doc["id"] = "singleton"
    return doc

@api_router.put("/settings")
async def update_settings(data: SettingsIn, admin=Depends(get_current_admin)):
    payload = data.model_dump()
    payload["id"] = "singleton"
    payload["updated_at"] = now_iso()
    await db.settings.update_one({"id": "singleton"}, {"$set": payload}, upsert=True)
    return payload


# ---------------- Contact ----------------

@api_router.post("/contact")
async def send_contact(data: ContactIn):
    doc = {
        "id": str(uuid.uuid4()),
        "name": data.name.strip()[:80],
        "email": data.email,
        "subject": (data.subject or "").strip()[:120],
        "message": data.message.strip()[:5000],
        "read": False,
        "created_at": now_iso(),
    }
    await db.contact_messages.insert_one(doc)
    doc.pop("_id", None)
    return {"ok": True, "id": doc["id"]}

@api_router.get("/contact-messages")
async def list_messages(admin=Depends(get_current_admin)):
    cursor = db.contact_messages.find({}, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(length=500)

@api_router.patch("/contact-messages/{msg_id}")
async def mark_read(msg_id: str, admin=Depends(get_current_admin)):
    await db.contact_messages.update_one({"id": msg_id}, {"$set": {"read": True}})
    return {"ok": True}

@api_router.delete("/contact-messages/{msg_id}")
async def delete_message(msg_id: str, admin=Depends(get_current_admin)):
    await db.contact_messages.delete_one({"id": msg_id})
    return {"ok": True}


# ---------------- Dashboard stats ----------------

@api_router.get("/admin/stats")
async def admin_stats(admin=Depends(get_current_admin)):
    return {
        "blog_posts": await db.posts.count_documents({"kind": "blog"}),
        "gossip_posts": await db.posts.count_documents({"kind": "gossip"}),
        "published": await db.posts.count_documents({"status": "published"}),
        "drafts": await db.posts.count_documents({"status": "draft"}),
        "comments": await db.comments.count_documents({}),
        "gallery_images": await db.gallery_images.count_documents({}),
        "albums": await db.albums.count_documents({}),
        "messages": await db.contact_messages.count_documents({}),
        "unread_messages": await db.contact_messages.count_documents({"read": False}),
    }


# ---------------- Startup ----------------

async def seed_admin():
    existing = await db.users.find_one({"email": ADMIN_EMAIL})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": ADMIN_EMAIL,
            "password_hash": hash_password(ADMIN_PASSWORD),
            "name": "Admin",
            "role": "admin",
            "created_at": now_iso(),
        })
        logger.info(f"Admin seeded: {ADMIN_EMAIL}")
    elif not verify_password(ADMIN_PASSWORD, existing["password_hash"]):
        await db.users.update_one({"email": ADMIN_EMAIL},
                                  {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}})
        logger.info("Admin password refreshed")

@app.on_event("startup")
async def startup():
    try:
        init_storage()
    except Exception as e:
        logger.warning(f"Storage init failed at startup (will retry lazily): {e}")
    try:
        await db.users.create_index("email", unique=True)
        await db.posts.create_index("slug", unique=True)
        await db.posts.create_index([("kind", 1), ("status", 1)])
    except Exception as e:
        logger.warning(f"Index creation warning: {e}")
    await seed_admin()

@app.on_event("shutdown")
async def shutdown():
    client.close()


# Root health
@api_router.get("/")
async def root():
    return {"status": "ok", "service": "district-chronicle"}


app.include_router(api_router)

cors_origins = [
    origin.strip()
    for origin in os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
