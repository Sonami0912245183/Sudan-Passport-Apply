
import React, { useRef, useState, useEffect } from 'react';
import { Icons, AppLogo } from './Icons';

interface CameraModuleProps {
  onCapture: (imgData: string) => void;
  onRetake: () => void;
}

export const CameraModule: React.FC<CameraModuleProps> = ({ onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [step, setStep] = useState<'INIT' | 'LIVENESS_BLINK' | 'LIVENESS_STILL' | 'PROCESSING' | 'VALIDATION_ERROR' | 'COMPLETE'>('INIT');
  const [guideText, setGuideText] = useState('يرجى وضع الوجه داخل الإطار');
  const [progress, setProgress] = useState(0);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  
  // Track attempts to simulate errors only on first try for demo purposes
  const attemptsRef = useRef(0);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } } 
      });
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
      
      // Reset state
      setStep('INIT');
      
      // Start Liveness Check Flow automatically after 1.5 seconds
      setTimeout(() => {
        startLivenessCheck();
      }, 1500);

    } catch (err) {
      console.error("Camera access denied", err);
      setGuideText("لا يمكن الوصول للكاميرا. يرجى التحقق من الإعدادات.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  // Simulated Liveness Detection Flow
  const startLivenessCheck = () => {
    setStep('LIVENESS_BLINK');
    setGuideText('الرجاء الرمش بالعينين للتحقق من الحيوية');
    
    // Simulate detecting a blink after 2.5 seconds
    setTimeout(() => {
      setStep('LIVENESS_STILL');
      setGuideText('ثبت وجهك ولا تتحرك لالتقاط الصورة');
      
      // Auto capture after stabilizing
      setTimeout(() => {
        capturePhoto();
      }, 2000);
    }, 2500);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setStep('PROCESSING');
    setGuideText('جاري المعالجة والتحقق البيومتري...');
    
    // Simulate Processing Progress
    let p = 0;
    const interval = setInterval(() => {
      p += 10;
      setProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        finalizeCapture();
      }
    }, 150);
  };

  const validateImage = (ctx: CanvasRenderingContext2D, width: number, height: number): { valid: boolean; reason?: string } => {
    // 1. Basic Brightness Check
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    let colorSum = 0;
    // Sample pixels for performance
    for (let i = 0; i < data.length; i += 16) { 
        colorSum += (data[i] + data[i+1] + data[i+2]) / 3;
    }
    const brightness = colorSum / (data.length / 16);
    
    // Check for extreme lighting conditions
    if (brightness < 30) return { valid: false, reason: "الإضاءة ضعيفة جداً. يرجى الانتقال لمكان مضيء." };
    if (brightness > 230) return { valid: false, reason: "الإضاءة ساطعة جداً. تجنب الضوء المباشر على الوجه." };

    // 2. Simulated AI Feedback (Demo Logic)
    // Fail the first attempt to demonstrate the feedback UI to the user
    attemptsRef.current += 1;
    if (attemptsRef.current === 1) {
       const errors = [
         "الوجه مائل. يرجى النظر مباشرة للكاميرا.",
         "العينان مغلقتان. يرجى المحاولة مرة أخرى.",
         "خلفية الصورة مشوشة. يرجى استخدام خلفية بلون موحد (أبيض).",
         "تم اكتشاف انعكاس نظارة. يرجى خلع النظارة."
       ];
       return { valid: false, reason: errors[Math.floor(Math.random() * errors.length)] };
    }

    return { valid: true };
  };

  const finalizeCapture = () => {
    const context = canvasRef.current!.getContext('2d');
    if (context && videoRef.current) {
      const size = Math.min(videoRef.current.videoWidth, videoRef.current.videoHeight);
      const startX = (videoRef.current.videoWidth - size) / 2;
      const startY = (videoRef.current.videoHeight - size) / 2;
      
      // Draw cropped square image
      context.drawImage(videoRef.current, startX, startY, size, size, 0, 0, 600, 600);
      
      // --- Validation Step ---
      const validation = validateImage(context, 600, 600);
      
      if (!validation.valid) {
          setStep('VALIDATION_ERROR');
          setFeedbackError(validation.reason || "خطأ غير معروف");
          return;
      }
      
      const dataUrl = canvasRef.current!.toDataURL('image/jpeg', 0.9);
      setStep('COMPLETE');
      onCapture(dataUrl);
    }
  };

  const handleRetry = () => {
    setFeedbackError(null);
    startLivenessCheck();
  };

  return (
    <div className="flex flex-col items-center w-full h-full relative overflow-hidden rounded-2xl bg-black">
       {/* Video Feed - Hidden when showing static captured canvas on error */}
       <video 
         ref={videoRef} 
         autoPlay 
         playsInline 
         muted 
         className={`w-full h-full object-cover transform scale-x-[-1] transition-opacity duration-500 ${step === 'PROCESSING' || step === 'VALIDATION_ERROR' ? 'hidden' : 'opacity-100'}`}
       />
       
       {/* Canvas - Shown during error to display the failed frame */}
       <canvas 
         ref={canvasRef} 
         width={600} 
         height={600} 
         className={`w-full h-full object-cover transform scale-x-[-1] ${step === 'VALIDATION_ERROR' ? 'block' : 'hidden'}`} 
       />

       {/* Overlay UI */}
       <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-10">
         
         {/* Top Logo - Hide on error to reduce clutter */}
         {step !== 'VALIDATION_ERROR' && (
             <div className="absolute top-4 opacity-80">
                <AppLogo className="w-10 h-10 drop-shadow-lg" />
             </div>
         )}

         {/* Face Guide Frame */}
         {(step === 'INIT' || step === 'LIVENESS_BLINK' || step === 'LIVENESS_STILL') && (
           <div className={`relative transition-all duration-500 ${step === 'LIVENESS_BLINK' ? 'scale-105 border-sudan-gold' : 'scale-100 border-white/70'}`}>
              <div className={`w-64 h-80 border-2 border-dashed rounded-[40%] mt-[-40px] transition-colors duration-300 ${step === 'LIVENESS_BLINK' ? 'border-sudan-gold' : 'border-white'}`}></div>
              
              {/* Scanning Line Animation */}
              {step === 'LIVENESS_STILL' && (
                <div className="absolute top-0 left-0 w-full h-1 bg-sudan-green shadow-[0_0_15px_rgba(0,255,0,0.8)] animate-[scan_2s_ease-in-out_infinite]"></div>
              )}
           </div>
         )}

         {/* Instruction Pill */}
         {(step === 'LIVENESS_BLINK' || step === 'LIVENESS_STILL') && (
            <div className="absolute bottom-20 px-6 py-2 bg-black/60 backdrop-blur-md rounded-full border border-white/10 transition-all transform duration-300">
            <p className={`text-white font-bold text-center ${step === 'LIVENESS_BLINK' ? 'animate-pulse' : ''}`}>
                {step === 'LIVENESS_BLINK' && <Icons.User className="inline-block ml-2 w-4 h-4 text-sudan-gold" />}
                {guideText}
            </p>
            </div>
         )}

         {/* Processing Spinner */}
         {step === 'PROCESSING' && (
           <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm z-20">
              <div className="w-20 h-20 border-4 border-white/20 border-t-sudan-green rounded-full animate-spin mb-4"></div>
              <p className="text-white font-bold mb-2">{progress}%</p>
              <p className="text-sudan-gold text-sm">جاري مطابقة المعايير البيومترية...</p>
           </div>
         )}

         {/* Error Feedback Overlay */}
         {step === 'VALIDATION_ERROR' && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-md z-30 pointer-events-auto p-6 animate-in fade-in zoom-in duration-300">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-red-900/20">
                    <Icons.Close className="text-red-600 w-10 h-10" />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-2 text-center">عذراً، الصورة غير مقبولة</h3>
                
                <div className="bg-red-900/40 border border-red-500/30 p-4 rounded-xl mb-8 max-w-xs text-center backdrop-blur-sm">
                    <p className="text-red-200 font-medium text-lg leading-relaxed">
                        {feedbackError}
                    </p>
                </div>
                
                <button 
                    onClick={handleRetry}
                    className="bg-white text-sudan-dark px-8 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-xl flex items-center gap-2"
                >
                    <Icons.Refresh size={20} />
                    إعادة المحاولة
                </button>
             </div>
         )}
       </div>
       
       <style>{`
         @keyframes scan {
           0% { top: 0%; opacity: 0; }
           10% { opacity: 1; }
           90% { opacity: 1; }
           100% { top: 100%; opacity: 0; }
         }
       `}</style>
    </div>
  );
};
