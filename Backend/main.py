import io
import os
import json
import shutil
from datetime import datetime, timedelta
from typing import List, Optional

import numpy as np
from PIL import Image
from dotenv import load_dotenv
from fastapi import FastAPI, File, UploadFile, Depends, HTTPException, status, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
import tensorflow as tf
from keras.models import load_model
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from groq import Groq
import jwt
from passlib.context import CryptContext
from fastapi.staticfiles import StaticFiles

import cv2

# Custom local imports
import models
import schemas
from database import get_db, engine, Base

load_dotenv()
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AgriAI - Enhanced Multi-Model Crop Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
         "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://192.168.100.16:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("upload", exist_ok=True)
app.mount("/upload", StaticFiles(directory="upload"), name="upload")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

SECRET_KEY = os.getenv("SECRET_KEY", "SUPER_SECRET_LEAFGUARD_KEY_XYZ_123")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440 

# -----------------------------------------------------------------------------
# 🛠️ HELPER & AUTH FUNCTIONS
# -----------------------------------------------------------------------------

def get_password_hash(password: str):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except Exception:
        raise credentials_exception
        
    user = db.query(models.User).filter(models.User.username == username).first()
    if user is None:
        raise credentials_exception
    return user

# -----------------------------------------------------------------------------
# 🔐 AUTHENTICATION ENDPOINTS
# -----------------------------------------------------------------------------

@app.post("/register")
def register_user(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(
        (models.User.username == user_data.username) | (models.User.email == user_data.email)
    ).first()
    
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username or Email already registered"
        )
    
    hashed_pwd = get_password_hash(user_data.password)
    new_user = models.User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hashed_pwd
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {"message": "User created successfully", "username": new_user.username}

@app.post("/login")
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    
    if not user or not pwd_context.verify(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# -----------------------------------------------------------------------------
# 🎙️ AUDIO TRANSCRIPTION ENDPOINT
# -----------------------------------------------------------------------------
@app.post("/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    current_user: models.User = Depends(get_current_user)
):
    temp_filename = f"upload/temp_{datetime.utcnow().timestamp()}_{file.filename}"
    
    try:
        with open(temp_filename, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        with open(temp_filename, "rb") as audio_file:
            transcription = groq_client.audio.transcriptions.create(
                file=(file.filename, audio_file.read()),
                model="whisper-large-v3",
                response_format="json"
            )

        if os.path.exists(temp_filename):
            os.remove(temp_filename)

        return {"text": transcription.text}

    except Exception as e:
        if os.path.exists(temp_filename):
            os.remove(temp_filename)
        print(f"Transcription Error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail=f"Speech recognition failed: {str(e)}"
        )

# -----------------------------------------------------------------------------
# 📋 ENHANCED SCHEMA FOR COMPREHENSIVE PATHOLOGY REPORTS
# -----------------------------------------------------------------------------
class DiseaseAnalysis(BaseModel):
    disease_name: str
    causative_agent: Optional[str] = "Pathogenic Microorganism"  # Fungi, Bacteria, Virus
    severity: str  # High, Medium, Low, or None
    symptoms: List[str] = [] # Specific visual symptoms identified
    solution: str
    immediate_action: str
    chemicals: List[str]
    dosage_instructions: Optional[str] = "Follow standard manufacturer guidelines."
    precautions: List[str]
    recovery_time: str
    water_requirement: str
    heat_index: str
    weather_condition: str
    dynamic_treatment_plan: List[str]

class ChatRequest(BaseModel):
    disease_name: str
    history: list = []  
    message: str
    lang: str = "en"

class ReportTranslationRequest(BaseModel):
    report: dict
    lang: str = "en"

@app.post("/translate-report")
def translate_report(request: ReportTranslationRequest):
    target_language = "Urdu script (اردو رسم الخط), with no Roman Urdu" if request.lang == "ur" else "clear, natural English"
    report = request.report
    translatable_fields = [
        "solution", "immediate_action", "chemicals", "dosage_instructions",
        "precautions", "recovery_time", "water_requirement", "heat_index",
        "weather_condition", "dynamic_treatment_plan",
    ]
    source_values = {field: report.get(field) for field in translatable_fields if field in report}

    prompt = f"""
Translate the following agricultural diagnosis report fields into {target_language}.
Return ONLY a valid JSON object with exactly the same field names and value types.
Preserve chemical product names, numbers, units, and day ranges; translate the surrounding guidance.
Do not translate disease_name or crop. Do not add or remove fields.

{json.dumps(source_values, ensure_ascii=False)}
"""

    try:
        response = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You translate plant-care reports accurately and return strict JSON."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.1,
            response_format={"type": "json_object"},
        )
        translated = json.loads(response.choices[0].message.content)
        return {**report, **translated}
    except Exception as error:
        print(f"Report translation failed: {error}")
        return report

# -----------------------------------------------------------------------------
# 🤖 DEEP LEARNING MODEL MANAGEMENT
# -----------------------------------------------------------------------------
POTATO_TOMATO_MODEL_PATH = "model/potato_tomato_model.keras"
CORN_COTTON_WHEAT_MODEL_PATH = "model/crop_disease_model(3).keras"

try:
    potato_tomato_model = load_model(POTATO_TOMATO_MODEL_PATH, compile=False)
    corn_cotton_wheat_model = load_model(CORN_COTTON_WHEAT_MODEL_PATH, compile=False)
    print("🤖 AI Diagnostics Models compiled successfully!")
except Exception as e:
    print(f"⚠️ Warning loading models locally: {e}. Check files structural paths.")

POTATO_TOMATO_CLASSES = [
    'Potato - Early Blight', 
    'Potato - Healthy', 
    'Potato - Late Blight', 
    'Tomato - Early Blight', 
    'Tomato - Healthy', 
    'Tomato - Late Blight'
]

CORN_COTTON_WHEAT_CLASSES = [
    'Corn - Blight', 
    'Corn - Common Rust', 
    'Corn - Gray Leaf Spot', 
    'Corn - Healthy',
    'Cotton - Aphids', 
    'Cotton - Army Worm', 
    'Cotton - Bacterial Blight',
    'Cotton - Healthy',
    'Cotton - Powdery Mildew', 
    'Cotton - Target Spot', 
    'Wheat - Black Rust', 
    'Wheat - Brown Rust', 
    'Wheat - Healthy',
    'Wheat - Leaf Blight',
    'Unsupported Specimen / Non-Crop'
]

@app.get("/")
def home():
    return {"message": "Multi-Model Crop Disease API Running with Groq"}

# -----------------------------------------------------------------------------
# 🌿 BALANCED PLANT FILTER & PREPROCESSING
# -----------------------------------------------------------------------------
def is_plant_image(image_bytes: bytes) -> bool:
    try:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return False

        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        lower_leaf = np.array([10, 20, 20])
        upper_leaf = np.array([95, 255, 255])
        
        leaf_mask = cv2.inRange(hsv, lower_leaf, upper_leaf)
        leaf_pixel_ratio = np.sum(leaf_mask > 0) / (img.shape[0] * img.shape[1])

        return leaf_pixel_ratio >= 0.015
    except Exception:
        return True 

def preprocess_crop_image(image_bytes: bytes) -> np.ndarray:
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image = image.resize((224, 224))
    
    image_array = np.array(image, dtype=np.float32)
    image_array = np.expand_dims(image_array, axis=0)
    
    return image_array

# -----------------------------------------------------------------------------
# 🌾 CORE DIAGNOSIS PREDICTION ROUTE (PROMPT IMPROVED)
# -----------------------------------------------------------------------------
@app.post("/predict")
async def predict_disease(
    model_type: str = Form(default="corn_cotton_wheat"), 
    lang: str = Form(default="ur"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    try:
        timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S")
        filename_clean = f"{current_user.id}_{timestamp}_{file.filename}"
        file_path = os.path.join("upload", filename_clean)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        file.file.seek(0)
        file_bytes = await file.read()

        def build_unsupported_response(reason_message: str):
            is_urdu_output = lang == "ur"
            unsupported_data = {
                "disease_name": "Unsupported Specimen",
                "causative_agent": "دستیاب نہیں" if is_urdu_output else "N/A",
                "severity": "None",
                "symptoms": ["غیر فصل یا ناقابل شناخت نمونہ ملا" if is_urdu_output else "Non-crop object or unidentifiable specimen detected"],
                "solution": "تصویر میں فصل کا قابل شناخت پتا نہیں ملا۔" if is_urdu_output else reason_message,
                "immediate_action": ("1. تصویر دوبارہ لیں: کیمرہ فصل کے پتے کے بالکل سامنے رکھیں۔ 2. نمونے پر فوکس کریں: پتا تصویر کے مرکزی حصے میں ہونا چاہیے۔" if is_urdu_output else "1. Re-capture Image: Position camera directly over a crop leaf. 2. Focus Specimen: Make sure the leaf occupies the central view."),
                "chemicals": [],
                "dosage_instructions": "دستیاب نہیں" if is_urdu_output else "N/A",
                "precautions": ["غیر نباتاتی اشیا، جانور یا عام پس منظر اپ لوڈ نہ کریں۔" if is_urdu_output else "Avoid uploading non-plant UI objects, animals, or general backgrounds."],
                "recovery_time": "دستیاب نہیں" if is_urdu_output else "N/A", 
                "water_requirement": "دستیاب نہیں" if is_urdu_output else "N/A", 
                "heat_index": "دستیاب نہیں" if is_urdu_output else "N/A", 
                "weather_condition": "دستیاب نہیں" if is_urdu_output else "N/A",
                "dynamic_treatment_plan": []
            }

            serialized_solution = json.dumps(unsupported_data)
            new_scan = models.ScanHistory(
                user_id=current_user.id, 
                crop_name="UNKNOWN", 
                disease_name="Unsupported Specimen",
                confidence="0.00%", 
                severity="None", 
                solution=serialized_solution, 
                image_url=file_path
            )
            db.add(new_scan)
            db.commit()
            db.refresh(new_scan)

            return {
                "scan_id": new_scan.id, 
                "prediction": "Unsupported Specimen", 
                "confidence": "0.00%",
                "crop": "UNKNOWN", 
                "is_supported": False, 
                **unsupported_data
            }

        # FILTER 1: Soft HSV check
        if not is_plant_image(file_bytes):
            return build_unsupported_response("The uploaded image does not appear to contain a valid crop leaf specimen.")

        image_final = preprocess_crop_image(file_bytes)

        identified_crop = "UNKNOWN"
        predicted_class = "Unknown Condition"
        confidence = 0.0

        # Model Inference Routing
        if model_type in ["potato_tomato", "potato", "tomato"]:
            prediction = potato_tomato_model.predict(image_final, verbose=0)[0]
            predicted_index = int(np.argmax(prediction))
            predicted_class = POTATO_TOMATO_CLASSES[predicted_index]
            confidence = float(prediction[predicted_index])
            identified_crop = "Potato" if "potato" in predicted_class.lower() else "Tomato"
        else:
            prediction = corn_cotton_wheat_model.predict(image_final, verbose=0)[0]
            predicted_index = int(np.argmax(prediction))
            confidence = float(prediction[predicted_index])
            predicted_class = CORN_COTTON_WHEAT_CLASSES[predicted_index]

            if predicted_index <= 3:
                identified_crop = "Corn"
            elif 4 <= predicted_index <= 9:
                identified_crop = "Cotton"
            elif 10 <= predicted_index <= 13:
                identified_crop = "Wheat"
            else:
                identified_crop = "UNKNOWN"

        if predicted_class == "Unsupported Specimen / Non-Crop" or identified_crop == "UNKNOWN":
            return build_unsupported_response("The AI model identified this image as a non-crop object or unsupported specimen.")

        min_confidence = 0.25 if identified_crop == "Wheat" else 0.40

        if confidence < min_confidence:
            return build_unsupported_response("Low classification confidence score. Target crop image not recognized.")

        clean_disease_name = predicted_class.replace(" - ", " ")
        formatted_confidence = f"{round(confidence * 100, 2)}%"
        output_language = (
            "Urdu script (اردو رسم الخط). Do not use English or Roman Urdu for the report text."
            if lang == "ur"
            else "clear, natural English"
        )

        # 🎯 ENHANCED GROQ PATHOLOGICAL AI GENERATION PROMPT
        prompt = f"""
        You are a senior agricultural pathologist and crop management consultant.
        The vision model detected "{clean_disease_name}" on crop "{identified_crop}".

        Write every human-readable value in the JSON report in {output_language}.
        Keep the JSON property names and disease_name value unchanged.

        Provide an actionable, field-tested agronomic diagnosis strictly matching this JSON schema:
        {{
            "disease_name": "{clean_disease_name}",
            "causative_agent": "Specific Pathogen Name (e.g., Alternaria solani / Xanthomonas campestris / Pest)",
            "severity": "High, Medium, Low, or None",
            "symptoms": [
                "Detailed visual symptom 1 (e.g., Concentric dark brown rings with chlorotic halo)",
                "Detailed visual symptom 2 (e.g., Lower leaves yellowing and dropping prematurely)",
                "Detailed visual symptom 3"
            ],
            "solution": "In-depth agronomic cause breakdown explaining humidity requirements, fungal spore spread, and field triggers.",
            "immediate_action": "1. Immediately isolate affected plants and remove diseased foliage. 2. Stop overhead irrigation to curb spore dispersion. 3. Prepare equipment for targeted fungicide application.",
            "chemicals": [
                "Fungicide/Chemical 1 (e.g., Copper Oxychloride 50% WP @ 2.5g/L)",
                "Fungicide/Chemical 2 (e.g., Azoxystrobin 23% SC @ 1 ml/L)"
            ],
            "dosage_instructions": "Detailed application guide: Mix 2.5g per liter of clean water. Spray thoroughly during early morning or late evening. Repeat after 7–10 days if high humidity persists.",
            "precautions": [
                "Wear protective gear (gloves & mask) during application, and explain briefly why this protects the farmer",
                "Ensure proper row-to-row spacing for canopy aeration, describing how airflow reduces leaf wetness and reinfection",
                "Sanitize pruning tools with 70% alcohol between cuts, noting how this stops the pathogen spreading plant to plant"
            ],
            "recovery_time": "7-14 Days post-treatment",
            "water_requirement": "2-3 full sentences: state the exact irrigation method to use or avoid, the ideal soil moisture range, the best time of day to water, and WHY this specific protocol matters for this disease (e.g. how wet leaves let spores germinate).",
            "heat_index": "2-3 full sentences: give the precise temperature range in which this disease is most aggressive, what happens to the pathogen above and below that range, and what the farmer should watch for as temperatures shift.",
            "weather_condition": "2-3 full sentences: describe the humidity level, cloud cover, wind, or rainfall pattern that accelerates this specific disease, and give a concrete field-level action the farmer can take in response (e.g. improve canopy airflow, avoid working the field during dew).",
            "dynamic_treatment_plan": [
                "Day 1: Prune infected foliage, destroy residues, and apply initial systemic spray -- add one sentence on exactly how to dispose of the removed material safely",
                "Day 3: Inspect surrounding field boundary for new lesions & adjust irrigation timing -- add one sentence on what a new lesion looks like so the farmer knows what to look for",
                "Day 7: Re-evaluate leaf growth and re-apply protective contact spray if wet weather continues -- add one sentence on how to judge whether the plant is recovering",
                "Day 14: Confirm disease containment and apply bio-stimulants for canopy recovery -- add one sentence on when to consider the crop fully recovered"
            ]
        }}

        IMPORTANT DETAIL REQUIREMENT: "solution", "immediate_action", "water_requirement", "heat_index", and "weather_condition"
        must each be genuinely detailed (roughly 2-4 sentences, not a single short line), written in plain, farmer-friendly
        language, and must explain the reasoning ("why") behind the advice, not just the instruction itself. Each item inside
        "precautions" and "dynamic_treatment_plan" should also be a fuller sentence (not a 2-4 word fragment) that explains what
        to do and why it matters.

        Rules: Output ONLY raw valid JSON object without markdown codeblocks or surrounding text.
        """

        try:
            response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": f"You are an expert plant pathologist who outputs strictly formatted JSON. All human-readable report values must be written in {output_language}."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                response_format={"type": "json_object"}
            )
            ai_data = json.loads(response.choices[0].message.content)
            validated_data = DiseaseAnalysis(**ai_data)
            ai_data = validated_data.model_dump()
            if lang == "ur":
                readable_values = [
                    ai_data.get("causative_agent", ""),
                    ai_data.get("solution", ""),
                    ai_data.get("immediate_action", ""),
                    ai_data.get("dosage_instructions", ""),
                    ai_data.get("water_requirement", ""),
                    ai_data.get("heat_index", ""),
                    ai_data.get("weather_condition", ""),
                    *ai_data.get("symptoms", []),
                    *ai_data.get("precautions", []),
                    *ai_data.get("dynamic_treatment_plan", []),
                ]
                if not any("\u0600" <= character <= "\u06ff" for value in readable_values for character in str(value)):
                    raise ValueError("AI returned non-Urdu report content")

        except Exception as e:
            print(f"Groq API Fallback Triggered: {e}")
            is_urdu_output = lang == "ur"
            disease_text = clean_disease_name.lower()

            if "rust" in disease_text:
                chemical_list = ["Tebuconazole 25.9% EC", "Mancozeb 75% WP"] if not is_urdu_output else ["ٹیبوکونازول 25.9% EC", "مینکوزیب 75% WP"]
                symptom_list = (
                    [
                        "Small reddish-brown to orange pustules erupt on the leaf surface and rupture to release a fine powdery spore mass",
                        "Affected leaves gradually turn yellow and dry out as the pustules multiply and merge into larger patches",
                        "Heavily infected leaves curl, wither, and drop prematurely, weakening overall plant vigor and reducing yield",
                    ]
                    if not is_urdu_output
                    else [
                        "پتوں پر چھوٹے سرخی مائل بھورے یا نارنجی رنگ کے دھبے بن جاتے ہیں جو پھٹ کر باریک پاؤڈر نما بیضے خارج کرتے ہیں",
                        "متاثرہ پتے آہستہ آہستہ زرد ہو کر خشک ہونا شروع ہو جاتے ہیں جب دھبے بڑھ کر آپس میں مل جاتے ہیں",
                        "زیادہ متاثرہ پتے مڑ کر وقت سے پہلے گر جاتے ہیں جس سے پودے کی مجموعی طاقت اور پیداوار متاثر ہوتی ہے",
                    ]
                )
                action_text = (
                    "Immediately remove and safely destroy (burn or bury, do not compost) the most heavily infected leaves to reduce the spore load in the field. "
                    "Then apply a targeted fungicide spray directly onto the active pustules during early morning or late evening, and stop overhead watering so leaves do not stay wet for long periods."
                    if not is_urdu_output
                    else "سب سے پہلے سب سے زیادہ متاثرہ پتے فوراً ہٹا کر محفوظ طریقے سے تلف کریں (جلا دیں یا زمین میں دبا دیں، کھاد میں شامل نہ کریں) تاکہ فصل میں بیضوں کی مقدار کم ہو۔ اس کے بعد صبح سویرے یا شام کے وقت فعال دھبوں پر براہ راست فنگس کش دوا کا اسپرے کریں، اور اوپر سے پانی دینا بند کر دیں تاکہ پتے زیادہ دیر تک گیلے نہ رہیں۔"
                )
                solution_text = (
                    f"{identified_crop} crop is showing {clean_disease_name}, a fungal rust infection that spreads through wind-borne spores and thrives whenever leaves remain wet for long stretches. "
                    f"Dense planting, poor airflow between rows, and prolonged morning dew create exactly the humid microclimate this pathogen needs to multiply and jump from plant to plant quickly."
                    if not is_urdu_output
                    else f"{identified_crop} میں {clean_disease_name} کی علامات دیکھی گئی ہیں، یہ ایک فنگل انفیکشن ہے جو ہوا کے ذریعے پھیلنے والے بیضوں سے آگے بڑھتا ہے اور اس وقت تیز ہوتا ہے جب پتے لمبے عرصے تک گیلے رہیں۔ گھنی کاشت، قطاروں کے درمیان ہوا کے بہاؤ کی کمی اور صبح کی طویل شبنم اسی نمی والے ماحول کو جنم دیتی ہے جس میں یہ جراثیم تیزی سے پھیلتا ہے۔"
                )
                precautions_list = (
                    [
                        "Increase spacing between plants or thin out overcrowded rows so air can move freely and leaves dry out faster after rain or dew, since standing moisture is what allows rust spores to germinate",
                        "Switch from overhead sprinklers to drip or furrow irrigation, because keeping the leaf surface dry directly cuts off the conditions the fungus needs to spread",
                    ]
                    if not is_urdu_output
                    else [
                        "پودوں کے درمیان فاصلہ بڑھائیں یا گھنی قطاروں کو پتلا کریں تاکہ ہوا آزادانہ طور پر گزر سکے اور بارش یا شبنم کے بعد پتے جلد خشک ہو جائیں، کیونکہ رکا ہوا پانی ہی بیضوں کو اگنے کا موقع دیتا ہے",
                        "اوپر سے چھڑکاؤ کرنے والی آبپاشی کے بجائے قطرے قطرے یا نالی والی آبپاشی اپنائیں، کیونکہ پتوں کی سطح خشک رکھنے سے فنگس کو پھیلنے کا موقع نہیں ملتا",
                    ]
                )
                recovery_window = (
                    "7-14 Days with consistent fungicide application, improved field ventilation, and dry foliage"
                    if not is_urdu_output
                    else "7-14 دن، بشرطیکہ باقاعدگی سے دوا کا استعمال، بہتر ہوا کا بہاؤ اور پتوں کی خشکی برقرار رکھی جائے"
                )
            elif "blight" in disease_text:
                chemical_list = ["Copper Oxychloride 50% WP", "Azoxystrobin + Difenoconazole"] if not is_urdu_output else ["کپر آکسیکلورائڈ 50% WP", "ایزوکساسٹروبین + ڈیفینوکو nazole"]
                symptom_list = (
                    [
                        "Dark brown to black lesions with visible concentric rings ('target spot' pattern) form on the older, lower leaves first",
                        "A pale yellow halo often surrounds each lesion, and the tissue inside eventually dries out and turns brittle",
                        "In humid weather the lesions expand quickly and merge, causing the whole leaf to wilt and drop within days",
                    ]
                    if not is_urdu_output
                    else [
                        "پرانے اور نچلے پتوں پر پہلے گہرے بھورے سے سیاہ دائرہ دار دھبے (نشانہ نما ساخت) بننا شروع ہو جاتے ہیں",
                        "اکثر دھبے کے گرد ہلکا زرد حلقہ نظر آتا ہے، اور اندر کا حصہ خشک ہو کر ٹوٹنے لگتا ہے",
                        "نمی والے موسم میں یہ دھبے تیزی سے پھیلتے اور آپس میں مل جاتے ہیں، جس سے پورا پتا چند دنوں میں مرجھا کر گر جاتا ہے",
                    ]
                )
                action_text = (
                    "Prune and remove infected leaves right away, keeping them away from healthy plants, and isolate the affected zone before spraying so spores are not carried on tools, hands, or clothing to unaffected rows."
                    if not is_urdu_output
                    else "متاثرہ پتے فوری طور پر کاٹ کر ہٹا دیں اور انہیں صحت مند پودوں سے دور رکھیں، اور اسپرے سے پہلے متاثرہ علاقے کو الگ کر دیں تاکہ اوزار، ہاتھوں یا کپڑوں کے ذریعے بیضے دوسری قطاروں تک نہ پہنچیں۔"
                )
                solution_text = (
                    f"{clean_disease_name} in {identified_crop} is closely linked to prolonged leaf wetness, poor canopy ventilation, and warm, humid weather that lets fungal spores germinate and spread between plants. "
                    f"Once conditions stay favorable for several days in a row, the infection can move from a few isolated leaves to the entire field very quickly."
                    if not is_urdu_output
                    else f"{identified_crop} میں {clean_disease_name} کا تعلق پتوں کی طویل نمی، کم ہوا کے بہاؤ اور گرم و مرطوب موسم سے ہے جو فنگس کے بیضوں کو اگنے اور پودوں کے درمیان پھیلنے کا موقع دیتا ہے۔ اگر یہ حالات مسلسل کئی دن برقرار رہیں تو انفیکشن چند پتوں سے پورے کھیت تک تیزی سے پھیل سکتا ہے۔"
                )
                precautions_list = (
                    [
                        "Keep foliage as dry as possible by watering the soil directly rather than the leaves, and by spacing plants so the canopy dries quickly after rain",
                        "Collect and remove all infected leaf residues from the field after pruning, since leftover debris lets the fungus survive and reinfect the next planting",
                    ]
                    if not is_urdu_output
                    else [
                        "پتوں کو جتنا ممکن ہو خشک رکھیں، اس کے لیے براہ راست جڑوں کو پانی دیں نہ کہ پتوں کو، اور پودوں کے درمیان اتنا فاصلہ رکھیں کہ بارش کے بعد جلد خشک ہو جائیں",
                        "کٹائی کے بعد متاثرہ پتوں کا فضلہ کھیت سے مکمل طور پر ہٹا دیں، کیونکہ بچا ہوا فضلہ فنگس کو زندہ رکھ کر اگلی فصل کو دوبارہ متاثر کر سکتا ہے",
                    ]
                )
                recovery_window = (
                    "10-14 Days with prompt residue removal and consistent dry-leaf management" if not is_urdu_output else "10-14 دن، بشرطیکہ فضلہ فوری ہٹایا جائے اور پتے مسلسل خشک رکھے جائیں"
                )
            elif "powdery" in disease_text or "mildew" in disease_text:
                chemical_list = ["Sulphur 80% WG", "Azoxystrobin + Difenoconazole"] if not is_urdu_output else ["سلفر 80% WG", "ایزوکساسٹروبین + ڈیفینوکو nazole"]
                symptom_list = (
                    [
                        "A white to grayish powder-like fungal coating appears on the upper leaf surface, and later on the underside and stems",
                        "Coated leaves lose their green color, curl, and become distorted as the fungus blocks light from reaching healthy tissue",
                        "Photosynthesis slows down noticeably, so the plant produces less energy and growth becomes stunted over time",
                    ]
                    if not is_urdu_output
                    else [
                        "پتوں کی اوپری سطح پر سفید یا مٹیالی پاؤڈر جیسی فنگس کی تہہ نمودار ہوتی ہے، جو بعد میں نچلی سطح اور تنے تک بھی پھیل جاتی ہے",
                        "تہہ جمی ہوئی جگہ کا سبز رنگ ختم ہو جاتا ہے، پتے مڑ جاتے ہیں اور فنگس روشنی کو صحت مند بافتوں تک پہنچنے سے روکتی ہے",
                        "فوٹو سنتھیس کا عمل نمایاں طور پر سست ہو جاتا ہے، جس سے پودا کم توانائی بناتا ہے اور نشوونما رک جاتی ہے",
                    ]
                )
                action_text = (
                    "Improve air movement around the canopy immediately by thinning crowded growth, and apply a targeted mildew spray as soon as the first white patch is visible, since powdery mildew spreads fastest before the farmer notices it has taken hold."
                    if not is_urdu_output
                    else "فوری طور پر گھنے پودوں کو پتلا کر کے ہوا کا بہاؤ بہتر بنائیں، اور جیسے ہی پہلا سفید دھبہ نظر آئے فوری ہدف دار اسپرے کریں، کیونکہ پاؤڈری پھپھوندی اکثر کسان کی نظر میں آنے سے پہلے ہی تیزی سے پھیل چکی ہوتی ہے۔"
                )
                solution_text = (
                    f"{clean_disease_name} in {identified_crop} usually appears when humidity stays moderately high without free-standing water, plant spacing is too tight, and airflow through the canopy is restricted. "
                    f"Unlike many fungal diseases it does not need wet leaves to spread, which is why it can still flare up even during otherwise dry weather."
                    if not is_urdu_output
                    else f"{identified_crop} میں {clean_disease_name} عام طور پر اس وقت ظاہر ہوتا ہے جب نمی درمیانی حد تک زیادہ رہے، پودوں کے درمیان فاصلہ کم ہو اور ہوا کا بہاؤ رکا ہوا ہو۔ یہ بیماری زیادہ تر فنگس کی طرح پتوں کے گیلے ہونے کی محتاج نہیں، اسی لیے خشک موسم میں بھی پھیل سکتی ہے۔"
                )
                precautions_list = (
                    [
                        "Maintain proper plant spacing and prune crowded foliage regularly so air keeps moving through the canopy and humidity does not build up around the leaves",
                        "Avoid excess nitrogen fertilizer, since it pushes out soft, dense new growth that is far more vulnerable to mildew infection",
                    ]
                    if not is_urdu_output
                    else [
                        "پودوں کے درمیان مناسب فاصلہ رکھیں اور گھنی شاخوں کی باقاعدگی سے کٹائی کریں تاکہ ہوا کا بہاؤ برقرار رہے اور پتوں کے گرد نمی جمع نہ ہو",
                        "زیادہ نائٹروجن کھاد سے گریز کریں، کیونکہ اس سے نرم اور گھنی نئی نشوونما ہوتی ہے جو پھپھوندی کے حملے کا زیادہ شکار ہوتی ہے",
                    ]
                )
                recovery_window = (
                    "7-10 Days with improved airflow and prompt spraying" if not is_urdu_output else "7-10 دن، بشرطیکہ ہوا کا بہاؤ بہتر ہو اور فوری اسپرے کیا جائے"
                )
            elif "aphid" in disease_text or "insect" in disease_text:
                chemical_list = ["Imidacloprid 17.8% SL", "Neem-based insecticide"] if not is_urdu_output else ["امیداکلوپرڈ 17.8% SL", "نیم پر مبنی کیڑے مار دوا"]
                symptom_list = (
                    [
                        "Clusters of small soft-bodied insects gather on the underside of leaves and along new shoots, feeding on plant sap",
                        "A sticky, shiny honeydew residue coats the leaves, which can attract ants and later develop a black sooty mould",
                        "New growth becomes curled, puckered, or distorted as the pests drain nutrients faster than the plant can replace them",
                    ]
                    if not is_urdu_output
                    else [
                        "چھوٹے نرم جسم والے کیڑوں کے جھنڈ پتوں کے نیچے اور نئی شاخوں پر جمع ہو کر پودے کا رس چوستے ہیں",
                        "پتوں پر چپچپا اور چمکدار ذائقہ (ہنی ڈیو) جم جاتا ہے، جو چیونٹیوں کو اپنی طرف کھینچتا ہے اور بعد میں کالی پھپھوندی بھی بن سکتی ہے",
                        "نئی نشوونما مڑی ہوئی اور خراب شکل کی ہو جاتی ہے کیونکہ کیڑے پودے سے غذائیت اس رفتار سے نکال لیتے ہیں جتنی پودا پوری نہیں کر پاتا",
                    ]
                )
                action_text = (
                    "Remove and destroy the most heavily infested shoots first to cut down the pest population quickly, then spray thoroughly around the underside of the remaining leaves where the insects hide and feed, since a surface-only spray on the top of the leaf will miss most of the colony."
                    if not is_urdu_output
                    else "سب سے پہلے سب سے زیادہ متاثرہ شاخیں ہٹا کر تلف کریں تاکہ کیڑوں کی تعداد فوری کم ہو، پھر باقی پتوں کے نیچے والے حصے پر اچھی طرح اسپرے کریں جہاں کیڑے چھپ کر رس چوستے ہیں، کیونکہ صرف اوپری سطح پر اسپرے کرنے سے زیادہ تر کیڑے بچ جاتے ہیں۔"
                )
                solution_text = (
                    f"{clean_disease_name} on {identified_crop} is caused by sap-sucking pests that multiply quickly in warm weather, weaken the plant by draining its nutrients, and can also spread viral diseases as they move from plant to plant. "
                    f"Left unchecked, a small colony can expand across an entire field within a couple of weeks."
                    if not is_urdu_output
                    else f"{identified_crop} پر {clean_disease_name} کا سبب رس چوسنے والے کیڑے ہیں جو گرم موسم میں تیزی سے بڑھتے ہیں، پودے کی غذائیت چوس کر اسے کمزور کرتے ہیں اور ایک پودے سے دوسرے تک وائرل بیماریاں بھی پھیلا سکتے ہیں۔ اگر بروقت قابو نہ کیا جائے تو چند ہفتوں میں یہ پورے کھیت میں پھیل سکتے ہیں۔"
                )
                precautions_list = (
                    [
                        "Monitor pest pressure weekly by checking the underside of leaves and new shoots, so an outbreak is caught while it is still small and easy to control",
                        "Remove alternate host weeds growing near the field edges, since these often shelter aphid colonies between cropping seasons and act as a re-infection source",
                    ]
                    if not is_urdu_output
                    else [
                        "ہر ہفتہ پتوں کے نیچے اور نئی شاخوں کو چیک کر کے کیڑوں کی نگرانی کریں، تاکہ حملہ ابھی چھوٹا ہونے کے دوران ہی قابو میں آ جائے",
                        "کھیت کے کناروں پر اگنے والی متبادل میزبان گھاس ہٹا دیں، کیونکہ یہ اکثر فصلوں کے موسموں کے درمیان کیڑوں کو پناہ دیتی ہے اور دوبارہ حملے کا ذریعہ بنتی ہے",
                    ]
                )
                recovery_window = (
                    "5-7 Days with prompt spraying and continued weekly monitoring" if not is_urdu_output else "5-7 دن، بشرطیکہ فوری اسپرے کیا جائے اور ہر ہفتہ نگرانی جاری رکھی جائے"
                )
            else:
                chemical_list = (["Standard Fungicide/Pesticide"] if not is_urdu_output else ["معیاری فنگس کش / کیڑے مار دوا"])
                symptom_list = (
                    [
                        "Visible discoloration or lesions on the leaf surface that spread further whenever humid weather persists",
                        "Reduced plant vigor, uneven growth, and slower recovery compared to unaffected plants nearby",
                    ]
                    if not is_urdu_output
                    else [
                        "پتوں کی سطح پر واضح رنگت کی تبدیلی یا دھبے، جو نمی والے موسم میں مزید پھیلتے ہیں",
                        "پودے کی طاقت میں کمی، غیر یکساں نشوونما اور قریبی صحت مند پودوں کے مقابلے میں سست بحالی",
                    ]
                )
                action_text = (
                    "Prune and remove the visibly infected foliage first so the pathogen has less material to spread from, then apply the correct targeted treatment strictly according to the product label, since using the wrong dosage or timing can make the infection harder to control."
                    if not is_urdu_output
                    else "پہلے واضح طور پر متاثرہ پتے کاٹ کر ہٹا دیں تاکہ جراثیم کے پھیلنے کا ذریعہ کم ہو، پھر مصنوعات کے لیبل کے مطابق درست ہدف دار علاج استعمال کریں، کیونکہ غلط مقدار یا وقت پر استعمال انفیکشن کو مزید مشکل بنا سکتا ہے۔"
                )
                solution_text = (
                    f"{identified_crop} shows signs of {clean_disease_name}. This condition is usually favored by moisture stress, poor field hygiene, and crowded planting that traps humidity around the leaves. "
                    f"Addressing the underlying field conditions alongside any spray treatment gives the plant the best chance of full recovery."
                    if not is_urdu_output
                    else f"{identified_crop} میں {clean_disease_name} کی علامات ہیں۔ یہ حالت عام طور پر نمی کے دباؤ، کھیت کی خراب صفائی اور گھنی کاشت سے پیدا ہوتی ہے جو پتوں کے گرد نمی جمع کر دیتی ہے۔ اسپرے کے علاج کے ساتھ ساتھ کھیت کی بنیادی حالت بہتر بنانا پودے کی مکمل بحالی کے امکانات بڑھا دیتا ہے۔"
                )
                precautions_list = (
                    [
                        "Maintain proper crop spacing and remove infected debris promptly, since crowded, untidy fields trap humidity and let the pathogen survive between seasons",
                        "Avoid watering foliage late in the day, because leaves that stay wet overnight give fungal and bacterial pathogens the extended damp window they need to establish",
                    ]
                    if not is_urdu_output
                    else [
                        "فصلوں کے درمیان مناسب فاصلہ رکھیں اور متاثرہ فضلہ فوری ہٹائیں، کیونکہ گھنے اور غیر صاف کھیت نمی جمع کرتے ہیں اور جراثیم کو موسموں کے درمیان زندہ رکھتے ہیں",
                        "دن کے آخر میں پتوں پر پانی دینے سے گریز کریں، کیونکہ رات بھر گیلے رہنے والے پتے فنگس اور بیکٹیریا کو قائم ہونے کا طویل موقع دیتے ہیں",
                    ]
                )
                recovery_window = (
                    "7-14 Days with consistent treatment and improved field hygiene" if not is_urdu_output else "7-14 دن، بشرطیکہ مسلسل علاج اور کھیت کی بہتر صفائی برقرار رکھی جائے"
                )

            if "healthy" in clean_disease_name.lower():
                chemical_list = []
                symptom_list = (
                    ["The scanned leaf shows uniform healthy green color, no lesions, spots, or wilting, and normal leaf shape and texture"]
                    if not is_urdu_output
                    else ["اسکین شدہ پتے کا رنگ یکساں صحت مند سبز ہے، کوئی دھبے، زخم یا مرجھاؤ نظر نہیں آتا اور پتے کی شکل و ساخت معمول کے مطابق ہے"]
                )
                action_text = (
                    "No treatment is needed right now. Continue regular field walks to catch early symptoms, keep up standard watering and fertilizing schedules, and re-scan periodically so any change is caught before it spreads."
                    if not is_urdu_output
                    else "فی الحال کسی علاج کی ضرورت نہیں۔ ابتدائی علامات پکڑنے کے لیے کھیت کا باقاعدہ معائنہ جاری رکھیں، پانی اور کھاد کا معمول کا شیڈول برقرار رکھیں، اور وقفے وقفے سے دوبارہ اسکین کریں تاکہ کوئی تبدیلی پھیلنے سے پہلے پکڑی جا سکے۔"
                )
                solution_text = (
                    f"{identified_crop} appears healthy. No disease symptoms were detected in the scanned leaf, which suggests current watering, spacing, and field hygiene practices are working well for this plant."
                    if not is_urdu_output
                    else f"{identified_crop} صحت مند نظر آتا ہے۔ اسکین شدہ پتے میں بیماری کی کوئی علامت نہیں ملی، جو ظاہر کرتا ہے کہ موجودہ آبپاشی، فاصلے اور کھیت کی صفائی کے طریقے اس پودے کے لیے مؤثر ثابت ہو رہے ہیں۔"
                )
                precautions_list = (
                    [
                        "Keep monitoring field conditions weekly, since even healthy-looking crops can develop early symptoms that are easy to miss without regular checks",
                        "Inspect leaves closely after irrigation or rain, when humidity is at its highest and any emerging disease is most likely to first appear",
                    ]
                    if not is_urdu_output
                    else [
                        "ہر ہفتہ کھیت کی حالت پر نگرانی جاری رکھیں، کیونکہ صحت مند نظر آنے والی فصل میں بھی ابتدائی علامات ظاہر ہو سکتی ہیں جو باقاعدہ معائنے کے بغیر نظر انداز ہو سکتی ہیں",
                        "آبپاشی یا بارش کے بعد پتوں کا قریب سے معائنہ کریں، کیونکہ اس وقت نمی سب سے زیادہ ہوتی ہے اور کسی بھی نئی بیماری کے ابھرنے کا امکان سب سے زیادہ ہوتا ہے",
                    ]
                )
                recovery_window = "No treatment needed" if not is_urdu_output else "کوئی علاج درکار نہیں"

            ai_data = {
                "disease_name": clean_disease_name,
                "causative_agent": "بیماری پیدا کرنے والا جرثومہ" if is_urdu_output else "Pathogenic Microorganism",
                "severity": "None" if "healthy" in clean_disease_name.lower() else "Medium",
                "symptoms": symptom_list,
                "solution": solution_text,
                "immediate_action": action_text,
                "chemicals": chemical_list,
                "dosage_instructions": (
                    "دوا کا استعمال ہمیشہ پیکٹ پر درج ہدایات کے مطابق کریں۔ عمومی طور پر 2 گرام دوا فی لیٹر صاف پانی میں اچھی طرح ملا کر صبح سویرے یا شام کے وقت اسپرے کریں، اور اگر نمی زیادہ رہے تو 7 سے 10 دن بعد دوبارہ اسپرے کریں۔"
                    if is_urdu_output
                    else "Always follow the exact rate printed on the product label. As a general guide, mix 2g of the recommended chemical per liter of clean water and spray thoroughly during early morning or late evening, repeating after 7-10 days if humid weather continues."
                ),
                "precautions": precautions_list,
                "recovery_time": recovery_window,
                "water_requirement": (
                    "زیادہ پانی اوپر سے چھڑکنے کے بجائے قطرے قطرے یا نالی کے ذریعے براہ راست جڑوں تک پہنچائیں، اور مٹی کی نمی کو تقریباً 55 سے 65 فیصد کے درمیان رکھیں تاکہ نہ خشکی ہو نہ پانی جمع ہو۔ اس سے پتوں کی سطح خشک رہتی ہے جو بیماری کے پھیلاؤ کو روکنے میں مدد دیتی ہے۔"
                    if is_urdu_output
                    else "Water the root zone directly with drip or furrow irrigation rather than overhead sprinklers, and keep soil moisture around 55-65% without letting water pool. This keeps the leaf surface dry, which is one of the simplest ways to slow the spread of most leaf diseases."
                ),
                "heat_index": (
                    "زیادہ تر پتوں کی بیماریاں 18°C سے 28°C کے درمیان سب سے زیادہ فعال ہوتی ہیں، خاص طور پر جب پتے گیلے رہیں۔ 35°C سے زیادہ یا 12°C سے کم درجہ حرارت پر جراثیم کی سرگرمی نمایاں طور پر سست پڑ جاتی ہے، اس لیے موسم کی تبدیلی پر نظر رکھیں۔"
                    if is_urdu_output
                    else "Most leaf diseases are most active between 18°C and 28°C, especially when leaves stay wet. Pathogen activity slows down noticeably above 35°C or below 12°C, so keeping an eye on the forecast helps anticipate when risk will rise or fall."
                ),
                "weather_condition": (
                    "زیادہ نمی (80 فیصد سے زیادہ) اور بادلوں والا مرطوب موسم بیماری کے پھیلاؤ کو تیز کرتا ہے۔ ایسے موسم میں کھیت میں ہوا کا بہاؤ بڑھانے اور غیر ضروری طور پر پتوں کو گیلا کرنے سے گریز کرنے کی کوشش کریں۔"
                    if is_urdu_output
                    else "High relative humidity (above 80%) combined with cloudy, still weather speeds up disease spread significantly. During such stretches, prioritize improving airflow through the canopy and avoid any unnecessary wetting of the leaves."
                ),
                "dynamic_treatment_plan": (
                    [
                        "دن 1: تمام واضح طور پر متاثرہ پتے احتیاط سے کاٹ کر ہٹائیں اور فوری اسپرے کریں",
                        "دن 3: کھیت کے کناروں پر نئے دھبوں کے لیے معائنہ کریں اور آبپاشی کا وقت ایڈجسٹ کریں",
                        "دن 7: پتوں کی نئی نشوونما دیکھیں اور اگر موسم مرطوب رہے تو دوبارہ اسپرے کریں",
                        "دن 14: بیماری قابو میں آنے کی تصدیق کریں اور پودے کی بحالی کے لیے نگہداشت جاری رکھیں",
                    ]
                    if is_urdu_output
                    else [
                        "Day 1: Carefully remove all clearly infected leaves and apply the first spray immediately",
                        "Day 3: Check the field edges for any new lesions and adjust irrigation timing so leaves are not left wet overnight",
                        "Day 7: Look at new leaf growth for signs of recovery, and re-apply the spray if humid weather has continued",
                        "Day 14: Confirm the disease is under control and keep up standard care to support full canopy recovery",
                    ]
                ),
            }

        serialized_solution = json.dumps(ai_data)

        new_scan = models.ScanHistory(
            user_id=current_user.id,
            crop_name=identified_crop,
            disease_name=ai_data["disease_name"],
            confidence=formatted_confidence,
            severity=ai_data["severity"],
            solution=serialized_solution,
            image_url=file_path
        )
        db.add(new_scan)
        db.commit()
        db.refresh(new_scan)

        return {
            "scan_id": new_scan.id,
            "prediction": clean_disease_name,
            "confidence": formatted_confidence,
            "crop": identified_crop,
            "is_supported": True,
            **ai_data
        }

    except Exception as outer_err:
        print(f"CRITICAL PREDICT ENDPOINT ERROR: {outer_err}")
        raise HTTPException(status_code=500, detail=str(outer_err))

# -----------------------------------------------------------------------------
# 💬 CHAT & HISTORY ENDPOINTS
# -----------------------------------------------------------------------------
@app.post("/chat")
async def chat_with_bot(request: ChatRequest):
    try:
        is_urdu_chat = request.lang.lower().startswith("ur")
        language_instruction = (
            "Respond only in Urdu script (اردو رسم الخط). Do not use English, Roman Urdu, Hindi, or Devanagari."
            if is_urdu_chat
            else "Respond only in clear, concise English."
        )
        messages = [
            {"role": "system", "content": f"You are an expert agricultural advisor helping a farmer whose crop has been diagnosed with '{request.disease_name}'.\n\n"
            f"CRITICAL LANGUAGE RULE: {language_instruction}\n"
            "Keep responses concise, practical, and easy to understand for a farmer." }
        ]
        
        for msg in request.history:
            role = "user" if msg.get("sender") == "user" else "assistant"
            messages.append({"role": role, "content": msg.get("text", "")})
            
        messages.append({"role": "user", "content": request.message})
        
        response = groq_client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=messages,
            temperature=0.5
        )
        return {"response": response.choices[0].message.content}
    except Exception as e:
        print(f"Chat error: {e}")
        return {"response": "Sorri, abhi advisor se rabta nahi ho pa raha."}

@app.get("/user/me")
async def get_current_user_profile(current_user: models.User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "username": current_user.username,  # Ya current_user.name (aap ke model par depend karta hai)
        "email": current_user.email,
        "created_at": getattr(current_user, "created_at", None)
    }

@app.get("/user/scans")
async def get_user_scan_history(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.ScanHistory).filter(models.ScanHistory.user_id == current_user.id).order_by(models.ScanHistory.id.desc()).all()

@app.get("/scans/{scan_id}/messages")
async def get_chat_history(scan_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.ChatMessage).filter(models.ChatMessage.scan_id == scan_id).order_by(models.ChatMessage.id.asc()).all()

@app.post("/scans/{scan_id}/messages")
async def save_chat_message(scan_id: int, message_data: schemas.ChatMessageCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    new_msg = models.ChatMessage(scan_id=scan_id, sender=message_data.sender, message_text=message_data.message_text)
    db.add(new_msg)
    db.commit()
    db.refresh(new_msg)    
    return new_msg