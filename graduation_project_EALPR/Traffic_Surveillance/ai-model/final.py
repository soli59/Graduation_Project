from fastapi import FastAPI, File, UploadFile
import cv2
import numpy as np
import shutil
import os
from ultralytics import YOLO

app = FastAPI()

# Load YOLO models for license plate detection and letter recognition
model_license = YOLO("best2.pt")
model_letters = YOLO("letters_best.pt")

# Directory for storing images
UPLOAD_FOLDER = "uploads/"
OUTPUT_FOLDER = "outputs/"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

# All the letters and numbers mapped to their Arabic equivalent
letters_map = {
    "alif": "أ", "baa": "ب", "taa": "ت", "thaa": "ث", "jeem": "ج", "7aa": "ح", "khaa": "خ", "daal": "د",
    "zaal": "ذ", "raa": "ر", "zay": "ز", "seen": "س", "sheen": "ش", "saad": "ص", "daad": "ض", "Taa": "ط",
    "Thaa": "ظ", "ain": "ع", "ghayn": "غ", "faa": "ف", "qaaf": "ق", "kaaf": "ك", "laam": "ل", "meem": "م",
    "noon": "ن", "haa": "هـ", "waw": "و", "yaa": "ى", "0": "٠", "1": "١", "2": "٢", "3": "٣", "4": "٤",
    "5": "٥", "6": "٦", "7": "٧", "8": "٨", "9": "٩"
}

@app.post("/analyze_license_plate/")
async def analyze_license_plate(file: UploadFile = File(...)):
    # Save the uploaded file
    file_path = os.path.join(UPLOAD_FOLDER, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Read image using OpenCV
    image = cv2.imread(file_path)
    
    # Run YOLO model to detect license plates
    result1 = model_license.predict(file_path, save=False)
    
    license_plate_text = None
    number = 0
    
    for results1 in result1:
        for box2 in results1.boxes:
            number += 1
            # Extract license plate coordinates
            x1, y1, x2, y2 = map(int, box2.xyxy[0].tolist())
            
            # Crop and process the detected license plate
            cropped_image = image[y1:y2, x1:x2]
            final_image = cv2.resize(cropped_image, (cropped_image.shape[1]*2, cropped_image.shape[0]*2))
            
            # Save intermediate processing steps
            cropped_path = os.path.join(OUTPUT_FOLDER, f"cropped_image{number}.jpg")
            cv2.imwrite(cropped_path, final_image)
            
            final_image_grey = cv2.cvtColor(final_image, cv2.COLOR_BGR2GRAY)
            cv2.imwrite(os.path.join(OUTPUT_FOLDER, f"cropped_image_grey{number}.jpg"), final_image_grey)
            
            _, final_image_bw = cv2.threshold(final_image_grey, 128, 255, cv2.THRESH_BINARY)
            cv2.imwrite(os.path.join(OUTPUT_FOLDER, f"cropped_image_binary{number}.jpg"), final_image_bw)
            
            resized_image = cv2.resize(final_image, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
            de_noise_image = cv2.GaussianBlur(resized_image, (5, 5), 0)
            final_path = os.path.join(OUTPUT_FOLDER, f"cropped_image_final{number}.jpg")
            cv2.imwrite(final_path, de_noise_image)
            
            # Run YOLO model to detect characters in the license plate
            result2 = model_letters.predict(cropped_path, save=False)
            
            for results2 in result2:
                detected_letters = []
                detected_numbers = []
                
                for box3 in results2.boxes:
                    cls = int(box3.cls)
                    class_name = results2.names[cls]
                    arabic_class_name = letters_map.get(class_name, class_name)
                    conf = float(box3.conf)
                    x_min = box3.xyxy[0][0].item()
                    
                    if class_name.isdigit():
                        detected_numbers.append((arabic_class_name, conf, x_min))
                    else:
                        detected_letters.append((arabic_class_name, conf, x_min))
                
                # Sort detected characters by their x-coordinates
                sorted_letters = sorted(detected_letters, key=lambda x: x[2], reverse=True)
                sorted_numbers = sorted(detected_numbers, key=lambda x: x[2], reverse=True)
                
                # Combine sorted letters and numbers to form the license plate text
                license_plate_text = " ".join([char[0] for char in sorted_letters + sorted_numbers])
                break  # Use the first result
            
            if license_plate_text:
                break  # Stop after processing the first license plate
    
    if license_plate_text:
        return {"license_plate": license_plate_text}
    else:
        return {"error": "No license plate detected"}