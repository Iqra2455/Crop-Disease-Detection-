# 🌿 Crop Disease Detection — LeafScan AI

An AI-powered crop disease detection application that helps farmers and users identify crop diseases from leaf images and receive intelligent treatment recommendations.

The system combines **Deep Learning, Computer Vision, FastAPI, React.js, and Generative AI** to provide an end-to-end crop health analysis experience.

---

## 📌 Overview

**LeafScan AI** is a smart crop disease detection platform designed to analyze crop leaf images and identify possible diseases using trained deep learning models.

Users can upload an image of a crop leaf, and the system:

1. Detects the crop type.
2. Analyzes the leaf image for disease.
3. Predicts the most likely disease.
4. Provides AI-generated treatment and management recommendations.
5. Displays the analysis through an interactive web interface.
6. Supports multilingual user interaction.

The project focuses on making AI-based crop health analysis more accessible and useful for farmers, students, researchers, and agricultural applications.

---

## ✨ Features

### 🌱 AI Crop Identification

The system can identify supported crops from uploaded images.

Currently supported crops include:

* 🌽 Corn
* 🌿 Cotton
* 🌾 Wheat
* 🥔 Potato
* 🍅 Tomato

### 🦠 Disease Detection

Deep learning models analyze crop leaf images to detect possible diseases.

The system supports disease analysis for multiple crop categories, including diseases such as:

* Leaf Blight
* Brown Rust
* Black Rust
* Common Rust
* Early Blight
* Gray Leaf Spot
* Healthy leaves
* And other supported disease classes

### 🤖 AI Treatment Recommendations

After disease detection, the application can generate intelligent recommendations including:

* Disease information
* Possible causes
* Treatment suggestions
* Prevention techniques
* Crop management recommendations

Generative AI is used to make the recommendations more informative and user-friendly.

### 📊 Crop Health Analysis

The application provides an easy-to-understand analysis of the uploaded leaf image and its predicted crop/disease condition.

### 🌍 Multilingual Support

The frontend includes localization support for:

* 🇬🇧 English
* 🇵🇰 Urdu

The architecture can be extended to additional languages such as Sindhi and Arabic.

### 📷 Image Upload

Users can upload crop leaf images directly through the web application for analysis.

Uploaded runtime images are intentionally excluded from Git using `.gitignore`.

### 🖥️ Modern Web Interface

The frontend is built with React.js and provides a modern interface for:

* Image uploading
* Disease analysis
* Crop information
* User interaction
* Dashboard functionality
* Treatment recommendations

---

# 🧠 AI / Machine Learning

## Crop Classification

The project uses a deep learning-based crop classification approach to identify the crop category before performing disease analysis.

The crop classification pipeline works approximately as:

```text
Leaf Image
     ↓
Preprocessing
     ↓
Crop Classification Model
     ↓
Crop Type
     ↓
Disease Analysis
```

---

## Disease Detection Model

The disease detection system uses a **DenseNet121** architecture with transfer learning.

The model architecture includes:

```text
Input Image
     ↓
DenseNet121
     ↓
Global Average Pooling
     ↓
Dense Layer
     ↓
Dropout
     ↓
Disease Classification
```

DenseNet121 is used as a pretrained feature extractor and fine-tuned for crop disease classification.

### Model Components

The repository contains trained models such as:

```text
Backend/model/
├── crop_disease_model.keras
├── crop_disease_model(3).keras
├── potato_tomato_model.keras
└── class_names.pkl
```

---

# 🏗️ System Architecture

The overall application follows an AI-powered full-stack architecture:

```text
                ┌──────────────────────┐
                │      React.js        │
                │      Frontend        │
                └──────────┬───────────┘
                           │
                           │ Image Upload
                           ↓
                ┌──────────────────────┐
                │       FastAPI        │
                │       Backend        │
                └──────────┬───────────┘
                           │
                           ↓
                ┌──────────────────────┐
                │   Crop Classifier    │
                │   Deep Learning      │
                └──────────┬───────────┘
                           │
                           ↓
                    Crop Identification
                           │
                           ↓
                ┌──────────────────────┐
                │ Disease Detection    │
                │    DenseNet121       │
                └──────────┬───────────┘
                           │
                           ↓
                    Disease Prediction
                           │
                           ↓
                ┌──────────────────────┐
                │    Generative AI     │
                │ Treatment Guidance   │
                └──────────┬───────────┘
                           │
                           ↓
                ┌──────────────────────┐
                │      Frontend        │
                │ Analysis + Results   │
                └──────────────────────┘
```

---

# 🛠️ Technology Stack

## Frontend

* React.js
* JavaScript
* HTML5
* CSS3
* Vite
* Bootstrap / utility-based styling
* React localization

## Backend

* Python
* FastAPI
* Uvicorn
* Pydantic
* REST APIs

## Machine Learning

* Python
* TensorFlow
* Keras
* DenseNet121
* NumPy
* Pillow
* Scikit-learn

## AI

* Generative AI API
* AI-generated disease information
* AI-generated treatment recommendations

## Database

The backend includes database integration for application data and user-related functionality.

## Development Tools

* Git
* GitHub
* VS Code
* Google Colab
* Postman

---

# 📂 Project Structure

```text
CropDisease/
│
├── Backend/
│   ├── model/
│   │   ├── class_names.pkl
│   │   ├── crop_disease_model.keras
│   │   ├── crop_disease_model(3).keras
│   │   └── potato_tomato_model.keras
│   │
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── package.json
│   ├── package-lock.json
│   └── requirements.txt
│
├── Frontend/
│   ├── public/
│   │   ├── assets/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── locales/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── i18n.js
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── Training/
│   └── train_model/
│       └── train.py
│
├── .gitignore
└── README.md
```

> **Note:** `Backend/upload/` is intentionally excluded from Git because it contains runtime uploaded images.

---

# 📊 Dataset

The project was developed using crop and disease image datasets for training and evaluation.

The training data includes images from different crop categories and disease conditions.

The project also uses non-crop/natural images as negative examples to help the system distinguish crop leaf images from unrelated images.

The dataset preparation process included:

* Image collection
* Data organization
* Image preprocessing
* Resizing
* Labeling
* Training/validation splitting
* Model training
* Model evaluation

---

# 🔬 Model Training

The models were trained using Python and TensorFlow/Keras.

The general training pipeline is:

```text
Dataset
   ↓
Image Preprocessing
   ↓
Data Splitting
   ↓
Transfer Learning
   ↓
Model Training
   ↓
Validation
   ↓
Model Evaluation
   ↓
Saved Keras Model
```

The trained models are stored in:

```text
Backend/model/
```

---

# 🚀 Installation

## 1. Clone the Repository

```bash
git clone https://github.com/Iqra2455/Crop-Disease-Detection-.git
```

Move into the project:

```bash
cd Crop-Disease-Detection-
```

---

# 🐍 Backend Setup

Move to the backend directory:

```bash
cd Backend
```

Create a Python virtual environment:

### Windows

```bash
python -m venv venv311
```

Activate it:

```powershell
venv311\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

---

# 🔐 Environment Variables

Create a `.env` file where required and add your API credentials.

Example:

```env
GROQ_API_KEY=your_api_key_here
```

Never commit your real API keys to GitHub.

The `.env` file is already excluded through `.gitignore`.

---

# ▶️ Run the Backend

From the project root:

```bash
uvicorn Backend.main:app --reload
```

Depending on your project configuration, you may also run:

```bash
uvicorn main:app --reload --app-dir Backend
```

The API will normally be available at:

```text
http://127.0.0.1:8000
```

FastAPI documentation:

```text
http://127.0.0.1:8000/docs
```

---

# ⚛️ Frontend Setup

Open another terminal.

Move into the frontend directory:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will provide a local development URL, usually similar to:

```text
http://localhost:5173
```

---

# 🔄 Application Workflow

The application follows this workflow:

```text
1. User opens LeafScan AI
          ↓
2. User uploads a crop leaf image
          ↓
3. Frontend sends image to FastAPI
          ↓
4. Backend preprocesses image
          ↓
5. Crop classification is performed
          ↓
6. Disease detection model analyzes image
          ↓
7. Disease prediction is generated
          ↓
8. Generative AI provides treatment guidance
          ↓
9. Results are returned to frontend
          ↓
10. User views crop health analysis
```

---

# 🧪 Example Use Case

A user uploads an image of a wheat leaf.

The system may process it as:

```text
Input
  ↓
Wheat Leaf Image
  ↓
Crop Detection
  ↓
Wheat
  ↓
Disease Detection
  ↓
Disease Prediction
  ↓
AI Explanation
  ↓
Treatment & Prevention Recommendations
```

---

# 📸 Screenshots

Add your application screenshots here.

Example:

```markdown
![Home Page](screenshots/home.png)

![Upload Page](screenshots/upload.png)

![Disease Analysis](screenshots/analysis.png)

![Dashboard](screenshots/dashboard.png)
```

You can create a `screenshots/` directory and place your selected application screenshots inside it.

---

# 🔒 Security

Sensitive information should never be committed to the repository.

The project ignores:

```text
.env
venv/
venv311/
node_modules/
__pycache__/
*.pyc
Backend/upload/
```

Runtime uploaded images are intentionally excluded from version control.

---

# ⚠️ Model File Note

Some trained model files are relatively large.

For example:

```text
crop_disease_model(3).keras
```

is larger than GitHub's recommended 50 MB file size.

For future model versions, **Git LFS** or external model storage can be used to manage large ML artifacts more efficiently.

---

# 🚧 Future Improvements

Possible future improvements include:

* [ ] Add more crop categories
* [ ] Add more disease classes
* [ ] Improve model accuracy
* [ ] Add disease severity estimation
* [ ] Add crop health score
* [ ] Add Sindhi language support
* [ ] Add Arabic language support
* [ ] Add treatment history
* [ ] Add farmer profile management
* [ ] Add cloud deployment
* [ ] Add mobile application
* [ ] Add real-time agricultural alerts
* [ ] Improve model explainability
* [ ] Add Grad-CAM visual explanations
* [ ] Add weather-based crop recommendations
* [ ] Add AI-powered agricultural assistant

---

# 🌱 Why LeafScan AI?

Traditional crop disease identification can require agricultural expertise and may take time.

LeafScan AI explores how **Computer Vision and Generative AI** can assist users by providing rapid image-based crop disease analysis and understandable recommendations.

The goal is to make modern AI technology more accessible for agricultural applications.

---

# 👩‍💻 Developer

**Iqra Jamali**

BS Information Technology

Interested in:

* Artificial Intelligence
* Machine Learning
* Computer Vision
* Generative AI
* Full-Stack Development
* AI-powered Applications

---

# ⭐ Contributing

Contributions, suggestions, and improvements are welcome.

To contribute:

```bash
git clone https://github.com/Iqra2455/Crop-Disease-Detection-.git
```

Create a new branch:

```bash
git checkout -b feature/your-feature
```

Make your changes and commit:

```bash
git add .
git commit -m "Add new feature"
```

Push your branch:

```bash
git push origin feature/your-feature
```

Then open a Pull Request.

---

# 📄 License

This project is currently intended for educational, research, and demonstration purposes.

Before using the application for real agricultural decisions, model predictions and AI-generated recommendations should be reviewed by qualified agricultural professionals.

---

# 🌾 LeafScan AI

**AI-powered crop disease detection for smarter crop health analysis.**

> 🌱 Detect. Analyze. Understand. Grow Smarter.
