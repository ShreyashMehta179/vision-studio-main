# AI Vision Engine – Smart Image Processing Studio

AI Vision Engine is a web-based intelligent image processing application designed to perform image enhancement, filtering, restoration, edge detection, and analysis operations on digital images. The project combines traditional image processing techniques with a lightweight rule-based AI system to automatically analyze images and recommend suitable enhancement operations.

The application supports image upload and real-time webcam processing, allowing users to apply multiple image processing functions and visualize outputs interactively using histograms and before-vs-after comparisons.

---

# 📌Project Overview

The main objective of this project is to provide an interactive platform where users can:

- Upload images or use webcam input
- Apply various image processing techniques
- Analyze image properties automatically
- Receive AI-based enhancement suggestions
- Compare original and processed outputs visually

The system demonstrates practical applications of image processing in medical imaging, satellite image analysis, photography enhancement, and computer vision.

---

#Features

## 📸 Image Input
- Image Upload
- Drag & Drop Support
- Real-Time Webcam Processing

---

## Intelligent Image Analysis
The system analyzes:

- Brightness
- Contrast
- Noise
- Blur
- Edge Density

Based on these parameters, the application suggests suitable image enhancement techniques automatically.

---

#Image Processing Functions

## 🔹 Basic Operations
- Grayscale Conversion
- Image Inversion
- Resize
- Rotation

---

##Filtering Operations
- Mean Filter
- Median Filter
- Gaussian Blur

---

##Image Enhancement
- Sharpening
- Histogram Equalization

---

##Edge Detection
- Sobel Operator
- Prewitt Operator
- Canny Edge Detection
- Laplacian Filter

---

##Color Processing
- RGB to HSV Conversion
- Pseudocolor Mapping

---

##Image Restoration
- Wiener Filtering
- Inverse Filtering

---

#AI Suggestion System

The project uses a **Rule-Based AI (Heuristic AI)** system.

The application analyzes image characteristics and automatically recommends suitable processing techniques.

### Example:
- Low Contrast → Histogram Equalization
- High Noise → Median Filter
- Blur Detected → Sharpening
- Weak Edges → Edge Detection

---

#Visualization Features
- RGB Histogram Visualization
- Before vs After Comparison
- Real-Time Output Preview
- Interactive Output Cards

---

#Technologies Used

## Frontend
- React.js
- TypeScript
- Tailwind CSS
- Framer Motion

##Visualization
- Chart.js

## Processing
- JavaScript ImageData API

---

# 📂 Project Structure

```bash
vision-studio-main/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   │   └── image-engine.ts
│   ├── pages/
│   └── test/
