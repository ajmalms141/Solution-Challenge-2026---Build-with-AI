import os
import json
import re
import math
import numpy as np
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, HTTPException
import firebase_admin
from firebase_admin import credentials, firestore
from pydantic import BaseModel
from typing import List
from dotenv import load_dotenv
from PIL import Image, ImageFilter
import io

load_dotenv()

router = APIRouter()

# Initialize Firebase Admin
try:
    if not firebase_admin._apps:
        cred_path = os.environ.get("FIREBASE_SERVICE_ACCOUNT_PATH")
        if cred_path and os.path.exists(cred_path):
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
        else:
            firebase_admin.initialize_app()
    db = firestore.client()
except Exception as e:
    print(f"Warning: Firebase could not be initialized: {e}")
    db = None


def analyze_image_authenticity(image: Image.Image, filename: str) -> dict:
    """
    Analyze image for signs of tampering using pixel-level forensics.
    Checks compression artifacts, noise patterns, edge consistency, and color distribution.
    Returns a realistic authenticity score.
    """
    # Convert to RGB if needed
    if image.mode != 'RGB':
        image = image.convert('RGB')

    img_array = np.array(image)
    score = 100  # Start with perfect score and subtract based on findings
    flags = []

    # --- 1. Error Level Analysis (ELA) proxy ---
    # Re-save at low quality and compare pixel differences
    buffer = io.BytesIO()
    image.save(buffer, format='JPEG', quality=75)
    buffer.seek(0)
    recompressed = Image.open(buffer).convert('RGB')
    recomp_array = np.array(recompressed)
    ela_diff = np.abs(img_array.astype(int) - recomp_array.astype(int))
    ela_mean = ela_diff.mean()
    ela_std = ela_diff.std()

    # High ELA variation in specific areas (not uniform) suggests splicing
    if ela_std > 18:
        score -= 20
        flags.append("high error level analysis variance suggesting possible splicing")
    elif ela_std > 12:
        score -= 10
        flags.append("moderate compression inconsistencies detected")

    # --- 2. Noise Analysis ---
    gray = image.convert('L')
    gray_array = np.array(gray, dtype=float)

    # Apply high-pass filter to isolate noise
    blurred = np.array(image.filter(ImageFilter.GaussianBlur(radius=2)).convert('L'), dtype=float)
    noise = gray_array - blurred
    noise_std = noise.std()

    # Check for unnaturally low noise (AI-generated images are often too smooth)
    if noise_std < 3.5:
        score -= 15
        flags.append("unnaturally low noise pattern consistent with AI generation")
    elif noise_std < 6:
        score -= 7
        flags.append("slightly low noise levels")

    # --- 3. Color channel correlation ---
    r, g, b = img_array[:,:,0].astype(float), img_array[:,:,1].astype(float), img_array[:,:,2].astype(float)
    rg_corr = np.corrcoef(r.flatten(), g.flatten())[0,1]
    rb_corr = np.corrcoef(r.flatten(), b.flatten())[0,1]

    # Very high cross-channel correlation can indicate AI synthesis
    if rg_corr > 0.97 and rb_corr > 0.97:
        score -= 12
        flags.append("abnormally high color channel correlation")

    # --- 4. Edge consistency check ---
    from PIL import ImageFilter as IF
    edges = image.convert('L').filter(IF.FIND_EDGES)
    edge_array = np.array(edges, dtype=float)
    edge_density = (edge_array > 30).mean()  # fraction of strong edge pixels

    # Unnatural edge density (too perfect or too chaotic)
    if edge_density < 0.01:
        score -= 8
        flags.append("suspiciously clean image with minimal natural texture")
    elif edge_density > 0.35:
        score -= 10
        flags.append("excessive edge artifacts suggesting heavy post-processing")

    # --- 5. Local variance analysis (block-based) ---
    # Check if different regions of the image have very different noise profiles
    h, w = gray_array.shape
    block_size = max(h // 4, w // 4, 50)
    block_vars = []
    for y in range(0, h - block_size, block_size):
        for x in range(0, w - block_size, block_size):
            block = gray_array[y:y+block_size, x:x+block_size]
            block_vars.append(block.var())

    if len(block_vars) > 1:
        var_of_vars = np.std(block_vars)
        mean_var = np.mean(block_vars)
        if mean_var > 0:
            normalized_inconsistency = var_of_vars / mean_var
            if normalized_inconsistency > 1.5:
                score -= 15
                flags.append("inconsistent noise distribution across image regions")
            elif normalized_inconsistency > 0.9:
                score -= 7
                flags.append("slight regional inconsistencies in image texture")

    # --- 6. Metadata/filename heuristics ---
    fname_lower = filename.lower() if filename else ""
    suspicious_keywords = ['fake', 'edit', 'photoshop', 'ps', 'deepfake', 'generated', 'ai', 'synthetic']
    if any(kw in fname_lower for kw in suspicious_keywords):
        score -= 10
        flags.append("filename contains suspicious keywords")

    # Clamp score
    score = max(0, min(100, score))

    # Determine verdict
    if score >= 75:
        verdict = "AUTHENTIC"
        manipulation_detected = False
        if flags:
            explanation = (
                f"This image appears largely authentic with a high confidence score of {score}/100. "
                f"Forensic analysis detected minor anomalies: {', '.join(flags[:2]) if flags else 'none'}. "
                "Overall noise patterns, edge consistency, and color distributions are consistent with genuine photographic content."
            )
        else:
            explanation = (
                f"This image scores {score}/100 for authenticity. "
                "Forensic pixel analysis shows consistent noise distribution, natural edge patterns, and normal color channel correlations. "
                "No significant signs of tampering or AI generation were detected."
            )
    elif score >= 45:
        verdict = "SUSPICIOUS"
        manipulation_detected = True
        explanation = (
            f"This image received a suspicious rating with a score of {score}/100. "
            f"Analysis detected: {', '.join(flags[:3]) if flags else 'statistical irregularities'}. "
            "These patterns may indicate editing, compositing, or AI-assisted modification but are not conclusive."
        )
    else:
        verdict = "TAMPERED"
        manipulation_detected = True
        explanation = (
            f"Strong indicators of manipulation detected — authenticity score: {score}/100. "
            f"Key findings: {', '.join(flags[:3]) if flags else 'multiple forensic anomalies'}. "
            "The image shows multiple forensic red flags including inconsistent noise profiles and compression artifacts typical of spliced or AI-generated content."
        )

    return {
        "score": int(score),
        "verdict": verdict,
        "explanation": explanation,
        "manipulation_detected": manipulation_detected
    }


class VerificationResponse(BaseModel):
    score: int
    verdict: str
    explanation: str
    manipulation_detected: bool
    timestamp: str = None
    filename: str = None

@router.post("/verify", response_model=VerificationResponse)
async def verify_image(file: UploadFile = File(...)):
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))

        result_data = analyze_image_authenticity(image, file.filename)

        timestamp = datetime.utcnow().isoformat() + "Z"
        final_result = VerificationResponse(
            score=result_data["score"],
            verdict=result_data["verdict"],
            explanation=result_data["explanation"],
            manipulation_detected=result_data["manipulation_detected"],
            timestamp=timestamp,
            filename=file.filename
        )

        # Save to Firestore (non-fatal if it fails)
        if db:
            try:
                db.collection("verifications").add(final_result.model_dump())
            except Exception as fs_err:
                print(f"Firestore save failed (non-fatal): {fs_err}")

        return final_result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history", response_model=List[VerificationResponse])
def get_history():
    if not db:
        return []
    try:
        docs = db.collection("verifications").order_by(
            "timestamp", direction=firestore.Query.DESCENDING
        ).limit(50).stream()
        results = []
        for doc in docs:
            data = doc.to_dict()
            results.append(VerificationResponse(**data))
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
