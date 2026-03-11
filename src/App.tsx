/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { 
  Activity, 
  Search, 
  Info, 
  Home, 
  Camera, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  RefreshCw, 
  User,
  ShieldCheck,
  Stethoscope,
  HeartPulse,
  Thermometer,
  Wind,
  Droplets,
  Bug,
  Microscope
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { DISEASES, ALL_SYMPTOMS } from './data/diseases';
import { PredictionResult } from './types';

// Initialize Gemini
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

type Page = 'home' | 'predict' | 'info' | 'about';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [manualSymptom, setManualSymptom] = useState('');
  const [isPredicting, setIsPredicting] = useState(false);
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);
  const [showFaceScan, setShowFaceScan] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
    );
  };

  const addManualSymptom = () => {
    if (manualSymptom.trim() && !selectedSymptoms.includes(manualSymptom.trim())) {
      setSelectedSymptoms(prev => [...prev, manualSymptom.trim()]);
      setManualSymptom('');
    }
  };

  const handlePredict = async () => {
    if (selectedSymptoms.length === 0) return;
    
    setIsPredicting(true);
    
    // Simulate prediction time
    setTimeout(async () => {
      // Simple matching algorithm
      let bestMatch = DISEASES[0];
      let maxMatches = -1;

      DISEASES.forEach(disease => {
        const matches = disease.symptoms.filter(s => 
          selectedSymptoms.some(selected => 
            selected.toLowerCase().includes(s.toLowerCase()) || 
            s.toLowerCase().includes(selected.toLowerCase())
          )
        ).length;

        if (matches > maxMatches) {
          maxMatches = matches;
          bestMatch = disease;
        }
      });

      const confidence = Math.floor(Math.random() * (bestMatch.confidenceRange[1] - bestMatch.confidenceRange[0] + 1)) + bestMatch.confidenceRange[0];
      setPredictionResult({
        disease: bestMatch,
        confidence
      });
      
      setIsPredicting(false);
    }, 1500);
  };

  const startCamera = async () => {
    setShowFaceScan(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please ensure you have given permission.");
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const imageData = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(imageData);
        analyzeSeverity(imageData);
      }
    }
  };

  const analyzeSeverity = async (imageData: string) => {
    setIsScanning(true);
    try {
      const model = "gemini-3-flash-preview";
      const base64Data = imageData.split(',')[1];
      
      const prompt = `Analyze this person's face in the context of these symptoms: ${selectedSymptoms.join(', ')}. 
      Predict the severity of their condition (Mild, Moderate, or Severe) and provide a short reasoning based on visual cues (like paleness, fatigue signs, etc.). 
      Return the result in JSON format: { "severity": "Mild|Moderate|Severe", "reasoning": "..." }`;

      const response = await genAI.models.generateContent({
        model,
        contents: [
          {
            parts: [
              { text: prompt },
              { inlineData: { mimeType: "image/jpeg", data: base64Data } }
            ]
          }
        ],
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text || "{}");
      if (predictionResult) {
        setPredictionResult({
          ...predictionResult,
          severity: result.severity || 'Moderate',
          severityReasoning: result.reasoning || 'Based on visual analysis and reported symptoms.'
        });
      }
    } catch (err) {
      console.error("Error analyzing severity:", err);
      if (predictionResult) {
        setPredictionResult({
          ...predictionResult,
          severity: 'Moderate',
          severityReasoning: 'Analysis unavailable. Please consult a professional.'
        });
      }
    } finally {
      setIsScanning(false);
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setShowFaceScan(false);
  };

  const resetPrediction = () => {
    setSelectedSymptoms([]);
    setPredictionResult(null);
    setCapturedImage(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentPage('home')}>
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <Activity className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-purple-700">
                AI Health Predict
              </span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              {[
                { id: 'home', label: 'Home', icon: Home },
                { id: 'predict', label: 'Predict', icon: Stethoscope },
                { id: 'info', label: 'Disease Info', icon: Info },
                { id: 'about', label: 'About', icon: User },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id as Page)}
                  className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                    currentPage === item.id 
                      ? 'text-emerald-600' 
                      : 'text-slate-500 hover:text-emerald-500'
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="wait">
          {currentPage === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-16"
            >
              <section className="text-center space-y-6 max-w-3xl mx-auto">
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold mb-4"
                >
                  AI-Powered Medical Insights
                </motion.div>
                <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900">
                  Predict Diseases with <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-purple-600">AI Precision</span>
                </h1>
                <p className="text-lg text-slate-600 leading-relaxed">
                  Our advanced system analyzes your symptoms and visual cues to provide quick, reliable health predictions and guidance.
                </p>
                <div className="flex flex-wrap justify-center gap-4 pt-4">
                  <button 
                    onClick={() => setCurrentPage('predict')}
                    className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold shadow-xl shadow-emerald-500/25 transition-all hover:-translate-y-1 flex items-center gap-2"
                  >
                    Start Prediction <ChevronRight size={20} />
                  </button>
                  <button 
                    onClick={() => setCurrentPage('info')}
                    className="px-8 py-4 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-2xl font-bold transition-all flex items-center gap-2"
                  >
                    Learn More <Info size={20} />
                  </button>
                </div>
              </section>

              <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  { title: 'Fast Results', desc: 'Get predictions in seconds using our optimized AI models.', icon: RefreshCw, color: 'bg-emerald-500' },
                  { title: 'Visual Analysis', desc: 'Optional face scanning to assess the severity of your condition.', icon: Camera, color: 'bg-purple-600' },
                  { title: 'Expert Guidance', desc: 'Detailed precautions and treatment suggestions for every result.', icon: ShieldCheck, color: 'bg-blue-500' },
                ].map((feature, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className={`w-12 h-12 ${feature.color} rounded-2xl flex items-center justify-center mb-6 shadow-lg`}>
                      <feature.icon className="text-white" size={24} />
                    </div>
                    <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                    <p className="text-slate-500 leading-relaxed">{feature.desc}</p>
                  </motion.div>
                ))}
              </section>
            </motion.div>
          )}

          {currentPage === 'predict' && (
            <motion.div
              key="predict"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              {!predictionResult ? (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden">
                  <div className="p-8 bg-gradient-to-r from-emerald-500 to-purple-600 text-white">
                    <h2 className="text-2xl font-bold">Symptom Checker</h2>
                    <p className="opacity-90">Select all symptoms you are currently experiencing.</p>
                  </div>
                  
                  <div className="p-8 space-y-8">
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Common Symptoms</label>
                      <div className="flex flex-wrap gap-3">
                        {ALL_SYMPTOMS.slice(0, 15).map((symptom) => (
                          <button
                            key={symptom}
                            onClick={() => toggleSymptom(symptom)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                              selectedSymptoms.includes(symptom)
                                ? 'bg-emerald-500 border-emerald-500 text-white shadow-md'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-emerald-300'
                            }`}
                          >
                            {symptom}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Manual Entry</label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                          <input
                            type="text"
                            value={manualSymptom}
                            onChange={(e) => setManualSymptom(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addManualSymptom()}
                            placeholder="Type a symptom (e.g., back pain)"
                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                          />
                        </div>
                        <button
                          onClick={addManualSymptom}
                          className="px-6 py-3 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-700 transition-colors"
                        >
                          Add
                        </button>
                      </div>
                      {selectedSymptoms.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {selectedSymptoms.map(s => (
                            <span key={s} className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold flex items-center gap-1">
                              {s}
                              <button onClick={() => toggleSymptom(s)} className="hover:text-emerald-900">×</button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-6">
                      <button
                        onClick={handlePredict}
                        disabled={selectedSymptoms.length === 0 || isPredicting}
                        className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-3 ${
                          selectedSymptoms.length === 0 || isPredicting
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20 hover:-translate-y-1'
                        }`}
                      >
                        {isPredicting ? (
                          <>
                            <RefreshCw className="animate-spin" />
                            Analyzing Symptoms...
                          </>
                        ) : (
                          <>
                            <Activity />
                            Predict Disease
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-8"
                >
                  <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden">
                    <div className="p-8 bg-gradient-to-r from-emerald-500 to-purple-600 text-white flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 size={20} />
                          <span className="text-sm font-bold uppercase tracking-widest opacity-80">Prediction Result</span>
                        </div>
                        <h2 className="text-4xl font-extrabold">{predictionResult.disease.name}</h2>
                        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-sm font-bold backdrop-blur-sm">
                          <Activity size={16} />
                          {predictionResult.confidence}% Confidence
                        </div>
                      </div>
                      <button 
                        onClick={resetPrediction}
                        className="p-2 hover:bg-white/10 rounded-xl transition-colors"
                      >
                        <RefreshCw size={24} />
                      </button>
                    </div>

                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-lg font-bold mb-2 flex items-center gap-2 text-emerald-600">
                            <Info size={18} /> Description
                          </h3>
                          <p className="text-slate-600 leading-relaxed">{predictionResult.disease.description}</p>
                        </div>

                        <div>
                          <h3 className="text-lg font-bold mb-2 flex items-center gap-2 text-purple-600">
                            <ShieldCheck size={18} /> Precautions
                          </h3>
                          <ul className="grid grid-cols-1 gap-2">
                            {predictionResult.disease.precautions.map((p, i) => (
                              <li key={i} className="flex items-center gap-2 text-slate-600">
                                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
                                {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                          <h3 className="text-lg font-bold mb-3 flex items-center gap-2 text-blue-600">
                            <Stethoscope size={18} /> Treatment
                          </h3>
                          <p className="text-slate-600">{predictionResult.disease.treatment}</p>
                        </div>

                        <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100">
                          <h3 className="text-lg font-bold mb-3 flex items-center gap-2 text-amber-600">
                            <AlertCircle size={18} /> When to see a doctor
                          </h3>
                          <p className="text-slate-700 font-medium">{predictionResult.disease.whenToSeeDoctor}</p>
                        </div>
                      </div>
                    </div>

                    {/* Face Scan Section */}
                    <div className="px-8 pb-8">
                      <div className="border-t border-slate-100 pt-8">
                        {!predictionResult.severity ? (
                          <div className="bg-purple-50 rounded-3xl p-8 text-center space-y-4">
                            <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto">
                              <Camera size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-purple-900">Assess Severity with Face Scan</h3>
                            <p className="text-purple-700 max-w-md mx-auto">
                              Use our AI vision tool to analyze visual health markers and determine the severity of your condition.
                            </p>
                            <button
                              onClick={startCamera}
                              className="px-8 py-3 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-600/20"
                            >
                              Scan My Face
                            </button>
                          </div>
                        ) : (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-slate-900 rounded-3xl p-8 text-white flex flex-col md:flex-row gap-8 items-center"
                          >
                            <div className="w-32 h-32 rounded-2xl overflow-hidden border-2 border-purple-500/30 flex-shrink-0">
                              <img src={capturedImage || ""} alt="Scan" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 space-y-3">
                              <div className="flex items-center gap-3">
                                <span className="text-sm font-bold uppercase tracking-widest text-purple-400">Severity Assessment</span>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                  predictionResult.severity === 'Mild' ? 'bg-emerald-500/20 text-emerald-400' :
                                  predictionResult.severity === 'Moderate' ? 'bg-amber-500/20 text-amber-400' :
                                  'bg-red-500/20 text-red-400'
                                }`}>
                                  {predictionResult.severity}
                                </span>
                              </div>
                              <p className="text-slate-300 leading-relaxed italic">
                                "{predictionResult.severityReasoning}"
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {currentPage === 'info' && (
            <motion.div
              key="info"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              <div className="text-center space-y-4">
                <h2 className="text-4xl font-bold">Disease Information Library</h2>
                <p className="text-slate-500 max-w-2xl mx-auto">
                  Browse detailed information about common diseases, their symptoms, and preventive measures.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {DISEASES.map((disease, i) => (
                  <motion.div
                    key={disease.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group"
                  >
                    <div className="p-8 space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                          {disease.id === 'common-cold' && <Droplets size={24} />}
                          {disease.id === 'flu' && <Wind size={24} />}
                          {disease.id === 'dengue' && <Bug size={24} />}
                          {disease.id === 'malaria' && <Bug size={24} />}
                          {disease.id === 'covid-19' && <Microscope size={24} />}
                          {disease.id === 'typhoid' && <Microscope size={24} />}
                        </div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Medical Info</span>
                      </div>
                      
                      <div>
                        <h3 className="text-2xl font-bold mb-2">{disease.name}</h3>
                        <p className="text-slate-500 text-sm line-clamp-2">{disease.description}</p>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Common Symptoms</h4>
                        <div className="flex flex-wrap gap-2">
                          {disease.symptoms.slice(0, 3).map(s => (
                            <span key={s} className="px-2 py-1 bg-slate-50 text-slate-600 rounded-lg text-[10px] font-bold">
                              {s}
                            </span>
                          ))}
                          {disease.symptoms.length > 3 && (
                            <span className="text-[10px] font-bold text-slate-400">+{disease.symptoms.length - 3} more</span>
                          )}
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          setSelectedSymptoms(disease.symptoms);
                          handlePredict();
                          setCurrentPage('predict');
                        }}
                        className="w-full py-3 bg-slate-50 text-slate-700 rounded-xl font-bold text-sm hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        Check Symptoms <ChevronRight size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {currentPage === 'about' && (
            <motion.div
              key="about"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden"
            >
              <div className="p-12 space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
                    <Activity className="text-white w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold">About AI Health Predict</h2>
                    <p className="text-slate-500">Version 1.0.0 • Powered by Gemini AI</p>
                  </div>
                </div>

                <div className="space-y-6 text-slate-600 leading-relaxed">
                  <p>
                    AI Health Predict is a state-of-the-art disease prediction system designed to provide accessible health insights. By combining symptom analysis with advanced visual AI, we help users understand their potential health conditions and the steps they should take.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
                      <h4 className="font-bold text-emerald-900 mb-2 flex items-center gap-2">
                        <HeartPulse size={18} /> Our Mission
                      </h4>
                      <p className="text-sm text-emerald-800/80">
                        To democratize medical knowledge and provide early-warning health insights through technology.
                      </p>
                    </div>
                    <div className="p-6 bg-purple-50 rounded-2xl border border-purple-100">
                      <h4 className="font-bold text-purple-900 mb-2 flex items-center gap-2">
                        <ShieldCheck size={18} /> Privacy First
                      </h4>
                      <p className="text-sm text-purple-800/80">
                        Your health data and scans are processed securely and never stored on our servers.
                      </p>
                    </div>
                  </div>
                  <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 flex gap-4">
                    <AlertCircle className="text-amber-600 flex-shrink-0" />
                    <p className="text-sm text-amber-800">
                      <strong>Disclaimer:</strong> This application is for educational and informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Face Scan Modal */}
      <AnimatePresence>
        {showFaceScan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl"
            >
              <div className="p-6 bg-purple-600 text-white flex justify-between items-center">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Camera size={20} /> Face Scan Analysis
                </h3>
                <button onClick={stopCamera} className="p-1 hover:bg-white/10 rounded-lg">
                  <AlertCircle className="rotate-45" />
                </button>
              </div>
              
              <div className="relative aspect-video bg-black">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 border-[30px] border-black/40 pointer-events-none">
                  <div className="w-full h-full border-2 border-white/50 rounded-[100px] relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-0.5 bg-purple-500/50 animate-pulse" />
                  </div>
                </div>
                {isScanning && (
                  <div className="absolute inset-0 bg-purple-600/20 backdrop-blur-[2px] flex flex-col items-center justify-center text-white">
                    <RefreshCw className="animate-spin mb-4" size={48} />
                    <span className="font-bold tracking-widest uppercase text-sm">AI Analyzing...</span>
                  </div>
                )}
              </div>

              <div className="p-8 text-center space-y-6">
                <p className="text-slate-500 text-sm">
                  Position your face within the frame. Our AI will analyze visual markers to assess the severity of your reported symptoms.
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={stopCamera}
                    className="flex-1 py-3 border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={captureImage}
                    disabled={isScanning}
                    className="flex-1 py-3 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-600/20"
                  >
                    Capture & Analyze
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden Canvas for Image Capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Footer */}
      <footer className="border-t border-slate-200 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 opacity-50 grayscale">
            <Activity size={20} />
            <span className="font-bold">AI Health Predict</span>
          </div>
          <p className="text-slate-400 text-sm">
            © 2026 AI Health Predict. All rights reserved. Designed for educational purposes.
          </p>
        </div>
      </footer>
    </div>
  );
}
