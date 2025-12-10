
import React, { useState, useEffect, useRef } from 'react';
import { Icons, AppLogo } from './components/Icons';
import { Button, Input, Card } from './components/UI';
import { CameraModule } from './components/CameraModule';
import { getGeminiSupportResponse } from './services/geminiService';
import { authenticateUser, getUserApplications, createPassportApplication, updateUserTheme } from './services/passportApi';
import { AppView, User, Application, ChatMessage } from './types';
import { Moon, Sun } from 'lucide-react';

// --- TRANSLATIONS ---
const TRANSLATIONS = {
  ar: {
    title: "خدمات الهجرة والجوازات",
    subtitle: "جمهورية السودان",
    desc: "البوابة الإلكترونية الرسمية لاستخراج وتجديد الجواز السوداني بتقنيات التحقق البيومتري.",
    loginBtn: "تسجيل الدخول / إنشاء حساب",
    langBtn: "English / تغيير اللغة",
    welcome: "مرحباً بك",
    loginSubtitle: "سجل دخولك للمتابعة",
    phoneLabel: "رقم الهاتف",
    ninLabel: "الرقم الوطني (11 خانة)",
    continue: "استمرار",
    otpTitle: "رمز التحقق",
    otpDesc: "تم إرسال رمز مكون من 4 أرقام إلى هاتفك",
    verify: "تأكيد",
    resend: "إعادة إرسال",
    didNotReceive: "لم يصلك الرمز؟",
    quickServices: "الخدمات السريعة",
    newPassport: "إصدار جواز جديد",
    renewPassport: "تجديد جواز سفر",
    myRequests: "طلباتي السابقة",
    ready: "جاهز للاستلام",
    pending: "قيد الانتظار",
    processing: "تحت المعالجة",
    currPassport: "رقم الجواز الحالي",
    startData: "البيانات الأولية",
    reviewData: "مراجعة البيانات",
    photoStep: "بصمة الوجه والصورة",
    paymentStep: "الدفع الإلكتروني",
    fetchData: "جلب البيانات",
    dataSuccess: "تم التحقق من البيانات بنجاح من السجل المدني.",
    fullName: "الاسم الرباعي (عربي)",
    fullNameEn: "الاسم (إنجليزي)",
    birthDate: "تاريخ الميلاد",
    job: "المهنة",
    birthPlace: "مكان الميلاد",
    nextPhoto: "التالي: التحقق الحيوي",
    aiNote: "نستخدم الذكاء الاصطناعي للتحقق من أنك مقدم الطلب الحقيقي (Liveness Check).",
    retake: "إعادة المحاولة",
    confirm: "تأكيد الصورة",
    photoSuccess: "تم اجتياز الفحص الحيوي بنجاح",
    serviceType: "نوع المعاملة",
    govtFees: "رسوم الدولة",
    serviceFees: "رسوم تقنية",
    total: "الإجمالي للدفع",
    payMethod: "وسيلة الدفع",
    payNow: "دفع وإرسال الطلب",
    successTitle: "تم استلام طلبك بنجاح",
    trackingNum: "رقم المتابعة الموحد",
    successNote: "احتفظ برقم المتابعة. ستصلك رسالة عند اكتمال الطباعة.",
    backHome: "الرئيسية",
    chatHelper: "الدعم الذكي",
    chatOnline: "متاح 24/7",
    chatWelcome: "مرحباً، أنا المساعد الذكي للجوازات. كيف أخدمك؟",
    writeQuery: "اكتب استفسارك...",
    closeChat: "إغلاق",
    loading: "جاري التحميل...",
    loginError: "عذراً، تأكد من صحة البيانات أو اتصل بالدعم",
    offline: "وضع غير متصل"
  },
  en: {
    title: "Immigration & Passport Services",
    subtitle: "Republic of Sudan",
    desc: "Official portal for Sudan Passport issuance with biometric verification.",
    loginBtn: "Login / Register",
    langBtn: "Change Language",
    welcome: "Welcome",
    loginSubtitle: "Sign in to access services",
    phoneLabel: "Phone Number",
    ninLabel: "National ID (11 Digits)",
    continue: "Continue",
    otpTitle: "Verification Code",
    otpDesc: "Enter the 4-digit code sent to you",
    verify: "Verify",
    resend: "Resend",
    didNotReceive: "No code received?",
    quickServices: "Quick Services",
    newPassport: "New Passport",
    renewPassport: "Renew Passport",
    myRequests: "History",
    ready: "Ready",
    pending: "Pending",
    processing: "Processing",
    currPassport: "Current Passport",
    startData: "Initial Data",
    reviewData: "Review",
    photoStep: "Biometric Photo",
    paymentStep: "Payment",
    fetchData: "Fetch Data",
    dataSuccess: "Data verified from Civil Registry.",
    fullName: "Full Name (Arabic)",
    fullNameEn: "Full Name (English)",
    birthDate: "Date of Birth",
    job: "Profession",
    birthPlace: "Place of Birth",
    nextPhoto: "Next: Liveness Check",
    aiNote: "AI is used to verify you are a real person (Liveness Check).",
    retake: "Retake",
    confirm: "Confirm Photo",
    photoSuccess: "Biometric Check Passed",
    serviceType: "Service Type",
    govtFees: "Govt Fees",
    serviceFees: "Tech Fees",
    total: "Total Amount",
    payMethod: "Payment Method",
    payNow: "Pay & Submit",
    successTitle: "Application Submitted",
    trackingNum: "Tracking ID",
    successNote: "Save this ID. You will be notified via SMS.",
    backHome: "Home",
    chatHelper: "Smart Support",
    chatOnline: "Available 24/7",
    chatWelcome: "Hello, I am the Passport AI Assistant. How can I help?",
    writeQuery: "Type here...",
    closeChat: "Close",
    loading: "Loading...",
    loginError: "Invalid data or connection error",
    offline: "Offline Mode"
  }
};

export default function App() {
  const [view, setView] = useState<AppView>(AppView.SPLASH);
  const [user, setUser] = useState<User | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [isLoading, setIsLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Application Form State
  const [loginData, setLoginData] = useState({ nin: '', phone: '' });
  const [formData, setFormData] = useState({ serviceType: 'NEW' });
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [lastApp, setLastApp] = useState<Application | null>(null);
  
  // OTP State
  const [otp, setOtp] = useState(['', '', '', '']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const t = TRANSLATIONS[lang];
  const isRTL = lang === 'ar';

  // Network Status Listener
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Dark Mode Effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Global Direction Effect
  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang, isRTL]);

  // Splash Effect
  useEffect(() => {
    if (view === AppView.SPLASH) {
      setTimeout(() => setView(AppView.ONBOARDING), 3000);
    }
  }, [view]);

  // Fetch data when dashboard loads
  useEffect(() => {
    if (view === AppView.DASHBOARD && user) {
      loadDashboardData();
    }
  }, [view, user]);

  const loadDashboardData = async () => {
    if (!user) return;
    setIsLoading(true);
    const apps = await getUserApplications(user.id);
    setApplications(apps);
    setIsLoading(false);
  }

  // Scroll Chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatOpen, isTyping]);

  // --- Handlers ---

  const handleLoginSubmit = () => {
    if (loginData.nin.length >= 5 && loginData.phone.length >= 9) {
      setView(AppView.OTP);
    } else {
      alert(lang === 'ar' ? 'الرجاء إدخال بيانات صحيحة' : 'Please enter valid data');
    }
  };

  const handleVerifyOtp = async () => {
    setIsLoading(true);
    const authenticatedUser = await authenticateUser(loginData.nin, loginData.phone);
    setIsLoading(false);

    if (authenticatedUser) {
      setUser(authenticatedUser);
      if (authenticatedUser.isDarkMode !== undefined) {
          setIsDarkMode(authenticatedUser.isDarkMode);
      }
      setView(AppView.DASHBOARD);
    } else {
       // Error is handled in authenticateUser with alert
    }
  };

  const handleLogout = () => {
     setUser(null);
     setApplications([]);
     setView(AppView.LOGIN);
     setLoginData({ nin: '', phone: '' });
     setOtp(['', '', '', '']);
  };

  const handleToggleDarkMode = async () => {
      const newMode = !isDarkMode;
      setIsDarkMode(newMode);
      if (user) {
          await updateUserTheme(user.id, newMode);
      }
  };

  const handleStartApply = (type: 'NEW' | 'RENEWAL') => {
    setFormData({ ...formData, serviceType: type });
    setView(AppView.APPLY_START);
  };

  const handleFetchData = () => {
    setIsLoading(true);
    // Simulate fetching from Civil Registry
    setTimeout(() => {
        setIsLoading(false);
        setView(AppView.APPLY_DATA);
    }, 1500);
  };

  const handlePayment = async () => {
    if (!user) return;
    setIsLoading(true);
    
    const newApp = await createPassportApplication(user.id, formData.serviceType as any, { method: 'BANKAK', amount: 125000 });
    
    setIsLoading(false);
    
    if (newApp) {
      setLastApp(newApp);
      setApplications(prev => [newApp, ...prev]);
      setView(AppView.SUCCESS);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: chatInput, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);

    const responseText = await getGeminiSupportResponse(chatInput);
    
    setIsTyping(false);
    setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'model', text: responseText, timestamp: Date.now() }]);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value !== '') {
       if (index < 3) otpRefs.current[index + 1]?.focus();
    }
  };

  // --- Views ---

  const renderSplash = () => (
    <div className="flex flex-col items-center justify-center h-screen bg-sudan-green relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
      
      <div className="w-56 h-56 bg-white rounded-full flex items-center justify-center shadow-2xl animate-pulse-slow mb-8 z-10 p-4 border-4 border-sudan-gold">
        <AppLogo className="w-full h-full" />
      </div>

      <h1 className="text-3xl text-white font-bold tracking-wider z-10 animate-slide-up text-center px-4 drop-shadow-md">
        {t.title}
      </h1>
      <p className="text-sudan-gold mt-3 z-10 animate-slide-up text-lg font-medium tracking-wide" style={{ animationDelay: '0.2s' }}>
        {t.subtitle}
      </p>
    </div>
  );

  const renderOnboarding = () => (
    <div className="flex flex-col h-screen bg-white text-gray-900 relative dark:bg-gray-900 dark:text-gray-100 transition-colors">
       <div className="absolute inset-0 bg-opacity-5 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-5 z-0 pointer-events-none dark:opacity-10 dark:invert"></div>
       
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center z-10">
        <AppLogo className="w-40 h-40 mb-10 drop-shadow-xl" />
        
        <h2 className="text-3xl font-bold text-sudan-green mb-4 dark:text-green-400">{t.title}</h2>
        <p className="text-gray-600 leading-relaxed mb-10 font-medium text-lg max-w-xs mx-auto dark:text-gray-300">
          {t.desc}
        </p>
        
        <Button onClick={() => setView(AppView.LOGIN)} className="mb-4 shadow-lg">{t.loginBtn}</Button>
        <button 
           onClick={() => setLang(l => l === 'ar' ? 'en' : 'ar')}
           className="text-sudan-green font-bold hover:text-sudan-gold transition-colors py-2 px-4 rounded-lg hover:bg-green-50 dark:text-green-400 dark:hover:bg-gray-800"
        >
          {t.langBtn}
        </button>
      </div>
    </div>
  );

  const renderLogin = () => (
    <div className="flex flex-col h-screen bg-white p-6 relative dark:bg-gray-900 transition-colors">
       <div className="absolute inset-0 bg-opacity-5 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-5 z-0 pointer-events-none dark:opacity-10 dark:invert"></div>
      
      <div className="mt-8 mb-6 flex flex-col items-center z-10">
        <div className="flex items-center gap-6 mb-8">
             <AppLogo className="w-24 h-24 drop-shadow-lg" />
             <div className="h-16 w-px bg-gray-200 dark:bg-gray-700"></div>
             <img 
               src="https://flagcdn.com/w160/sd.png" 
               alt="Sudan Flag" 
               className="w-20 h-auto rounded shadow-sm border border-gray-100 dark:border-gray-700"
             />
        </div>
        <h2 className="text-2xl font-bold text-sudan-dark text-center dark:text-white">{t.welcome}</h2>
        <p className="text-gray-500 text-sm dark:text-gray-400">{t.loginSubtitle}</p>
      </div>
      
      <div className="space-y-5 z-10">
        <Input 
          label={t.phoneLabel} 
          placeholder="+249 9123 45678" 
          type="tel" 
          dir="ltr"
          value={loginData.phone}
          onChange={(e) => setLoginData({...loginData, phone: e.target.value})}
          className={isRTL ? "text-left font-mono" : "text-left font-mono"}
          icon={<Icons.User size={18} />} 
        />
        
        <Input 
          label={t.ninLabel} 
          placeholder="111-xxxx-xxxx" 
          type="number" 
          value={loginData.nin}
          onChange={(e) => setLoginData({...loginData, nin: e.target.value})}
          icon={<Icons.FileText size={18} />} 
        />
      </div>
      
      <div className="flex-1"></div>
      <Button onClick={handleLoginSubmit} className="z-10">{t.continue}</Button>
    </div>
  );

  const renderOTP = () => (
    <div className="flex flex-col h-screen bg-white p-6 dark:bg-gray-900 transition-colors">
       <button onClick={() => setView(AppView.LOGIN)} className={`self-end mb-8 text-sudan-green hover:bg-green-50 p-2 rounded-full transition-colors ${isRTL ? '' : 'rotate-180'} dark:text-green-400 dark:hover:bg-gray-800`}>
         <Icons.LogOut className={isRTL ? 'rotate-180' : ''} />
       </button>
       
       <h2 className="text-2xl font-bold text-sudan-green mb-2 dark:text-green-400">{t.otpTitle}</h2>
       <p className="text-gray-600 mb-8 font-medium dark:text-gray-400">{t.otpDesc}</p>
       
       <div className="flex gap-4 justify-center mb-10" dir="ltr">
         {otp.map((digit, i) => (
           <input 
             key={i} 
             ref={(el) => { otpRefs.current[i] = el; }}
             value={digit}
             onChange={(e) => handleOtpChange(i, e.target.value)}
             className="w-16 h-16 border-2 border-gray-300 rounded-2xl text-center text-3xl font-bold text-sudan-dark bg-white shadow-sm focus:border-sudan-green focus:outline-none focus:ring-4 focus:ring-green-100 transition-all placeholder-gray-200 dark:bg-gray-800 dark:border-gray-600 dark:text-white dark:focus:ring-green-900" 
             maxLength={1}
             placeholder="-"
             type="tel"
             autoFocus={i === 0}
           />
         ))}
       </div>
       
       <Button onClick={handleVerifyOtp} isLoading={isLoading}>{t.verify}</Button>
       
       <p className="text-center mt-6 text-sm text-gray-500 dark:text-gray-400">
         {t.didNotReceive} <button className="text-sudan-gold font-bold hover:underline mx-1">{t.resend}</button>
       </p>
    </div>
  );

  const renderDashboard = () => (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Header */}
      <div className="bg-sudan-green p-6 pb-12 rounded-b-[2.5rem] shadow-lg relative z-10 overflow-hidden dark:bg-gray-800">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
        <div className="flex justify-between items-center mb-6 relative z-10">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md border-2 border-sudan-gold overflow-hidden dark:bg-gray-700">
               <span className="text-sudan-green font-bold text-lg dark:text-white">{isRTL ? 'م' : 'U'}</span>
             </div>
             <div>
               <p className="text-sudan-gold text-xs font-bold">{t.welcome}</p>
               <p className="text-white font-bold text-lg">{user?.name ? user.name.split(' ')[0] : 'User'}</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
            {isOffline && (
                <span className="text-red-300 text-xs bg-red-900/30 px-2 py-1 rounded-md animate-pulse">
                    <Icons.LogOut size={12} className="inline mr-1" /> {t.offline}
                </span>
            )}
             <button 
              onClick={handleToggleDarkMode} 
              className="text-white bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={() => setLang(l => l === 'ar' ? 'en' : 'ar')} 
              className="text-white bg-white/10 px-3 py-1 rounded-full text-xs font-bold hover:bg-white/20 transition-colors"
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
            <button onClick={handleLogout} className="text-white bg-white/10 p-2 rounded-full hover:bg-red-500/80 transition-colors" title="تسجيل الخروج">
              <Icons.LogOut size={20} className={isRTL ? 'rotate-180' : ''}/>
            </button>
          </div>
        </div>
        
        <Card className="flex flex-col gap-3 !p-4 !bg-white/95 backdrop-blur-sm shadow-xl border-none relative z-10 dark:!bg-gray-800/95">
           <div className="flex justify-between items-center border-b border-gray-100 pb-2 dark:border-gray-700">
             <span className="text-gray-500 text-sm font-medium dark:text-gray-400">{t.ninLabel}</span>
             <span className="font-mono font-bold text-sudan-dark text-lg dark:text-white">{user?.nin}</span>
           </div>
           {user?.passportNumber && (
             <div className="flex justify-between items-center">
               <span className="text-gray-500 text-sm font-medium dark:text-gray-400">{t.currPassport}</span>
               <span className="font-mono font-bold text-sudan-green text-lg dark:text-green-400">{user?.passportNumber}</span>
             </div>
           )}
        </Card>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 -mt-6 z-20 pb-24 hide-scrollbar">
        <h3 className={`font-bold text-gray-800 mb-4 px-2 text-lg ${isRTL ? 'text-right' : 'text-left'} dark:text-gray-200`}>{t.quickServices}</h3>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button onClick={() => handleStartApply('NEW')} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center gap-3 hover:bg-green-50 hover:border-sudan-green transition-all group transform hover:-translate-y-1 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center text-sudan-green group-hover:bg-sudan-green group-hover:text-white transition-colors shadow-inner dark:bg-green-900/30 dark:text-green-400">
              <Icons.FileText size={28} />
            </div>
            <span className="font-bold text-sm text-gray-800 dark:text-gray-200">{t.newPassport}</span>
          </button>
          <button onClick={() => handleStartApply('RENEWAL')} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center gap-3 hover:bg-yellow-50 hover:border-sudan-gold transition-all group transform hover:-translate-y-1 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700">
            <div className="w-14 h-14 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-700 group-hover:bg-sudan-gold group-hover:text-white transition-colors shadow-inner dark:bg-yellow-900/30 dark:text-yellow-500">
              <Icons.Refresh size={28} />
            </div>
            <span className="font-bold text-sm text-gray-800 dark:text-gray-200">{t.renewPassport}</span>
          </button>
        </div>

        <h3 className={`font-bold text-gray-800 mb-4 px-2 text-lg ${isRTL ? 'text-right' : 'text-left'} dark:text-gray-200`}>{t.myRequests}</h3>
        <div className="space-y-3">
          {isLoading ? (
            <div className="text-center p-4 text-gray-500 dark:text-gray-400">{t.loading}</div>
          ) : applications.length === 0 ? (
             <div className="text-center p-6 bg-white rounded-xl text-gray-400 text-sm border border-dashed dark:bg-gray-800 dark:text-gray-500 dark:border-gray-700">لا توجد طلبات سابقة</div>
          ) : (
            applications.map(app => (
              <div key={app.id} className={`bg-white p-4 rounded-xl flex items-center justify-between shadow-sm border border-gray-100 dark:bg-gray-800 dark:border-gray-700 ${isRTL ? 'border-r-4 border-r-sudan-green dark:border-r-green-600' : 'border-l-4 border-l-sudan-green dark:border-l-green-600'}`}>
                <div>
                  <p className="font-bold text-gray-800 text-sm dark:text-gray-200">{app.type === 'NEW' ? t.newPassport : t.renewPassport}</p>
                  <p className="text-xs text-gray-500 mt-1 font-medium dark:text-gray-400">{app.date} • {app.trackingId}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-lg font-bold ${
                  app.status === 'READY' ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' : 
                  app.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
                }`}>
                  {app.status === 'READY' ? t.ready : app.status === 'PENDING' ? t.pending : t.processing}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  const renderApplyFlow = () => (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900 transition-colors">
      {/* Header Step */}
      <div className="bg-sudan-green p-4 flex items-center text-white gap-4 shadow-md z-10 relative overflow-hidden dark:bg-gray-800">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
        <button onClick={() => {
           if(view === AppView.APPLY_START) setView(AppView.DASHBOARD);
           else if(view === AppView.APPLY_DATA) setView(AppView.APPLY_START);
           else if(view === AppView.APPLY_PHOTO) setView(AppView.APPLY_DATA);
           else if(view === AppView.APPLY_PAYMENT) setView(AppView.APPLY_PHOTO);
        }} className="hover:bg-white/20 p-1 rounded-full transition-colors z-10">
          <Icons.LogOut className={isRTL ? 'rotate-180' : ''} size={24} />
        </button>
        <h3 className="font-bold flex-1 text-center text-lg z-10">
          {view === AppView.APPLY_START ? t.startData : 
           view === AppView.APPLY_DATA ? t.reviewData : 
           view === AppView.APPLY_PHOTO ? t.photoStep : t.paymentStep}
        </h3>
        <div className="w-6"></div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-900">
        {view === AppView.APPLY_START && (
          <div className="animate-slide-up">
            <h2 className="text-xl font-bold text-sudan-dark mb-2 dark:text-white">{t.ninLabel}</h2>
            <p className="text-gray-600 text-sm mb-6 font-medium dark:text-gray-400">{t.desc}</p>
            <Input label={t.ninLabel} defaultValue={user?.nin} readOnly className="bg-gray-100 dark:bg-gray-700 dark:text-gray-300" icon={<Icons.FileText size={18} />} />
            <Input 
              label={t.phoneLabel} 
              defaultValue={user?.phone}
              readOnly
              className="bg-gray-100 text-left font-mono dark:bg-gray-700 dark:text-gray-300"
              icon={<Icons.User size={18} />} 
              dir="ltr"
            />
            <div className="mt-8">
               <Button onClick={handleFetchData} isLoading={isLoading}>{t.fetchData}</Button>
            </div>
          </div>
        )}

        {view === AppView.APPLY_DATA && (
          <div className="animate-slide-up">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-start gap-3 dark:bg-blue-900/30 dark:border-blue-800">
              <Icons.CheckCircle className="text-blue-500 shrink-0 mt-1 dark:text-blue-400" size={20} />
              <p className="text-sm text-blue-900 font-medium dark:text-blue-200">{t.dataSuccess}</p>
            </div>
            <div className="space-y-4">
              <Input label={t.fullName} readOnly value={user?.name} className="bg-gray-100 cursor-not-allowed dark:bg-gray-700 dark:text-gray-300" />
              <Input label={t.fullNameEn} readOnly value="Ali Mohammed Ahmed" className="bg-gray-100 cursor-not-allowed dark:bg-gray-700 dark:text-gray-300" />
              <Input label={t.birthDate} readOnly value="1990-05-15" className="bg-gray-100 cursor-not-allowed dark:bg-gray-700 dark:text-gray-300" />
              <Input label={t.job} defaultValue={lang === 'ar' ? "مهندس برمجيات" : "Software Engineer"} />
              <Input label={t.birthPlace} readOnly value={lang === 'ar' ? "الخرطوم" : "Khartoum"} className="bg-gray-100 cursor-not-allowed dark:bg-gray-700 dark:text-gray-300" />
            </div>
            <div className="mt-8">
               <Button onClick={() => setView(AppView.APPLY_PHOTO)}>{t.nextPhoto}</Button>
            </div>
          </div>
        )}

        {view === AppView.APPLY_PHOTO && (
          <div className="h-full flex flex-col animate-slide-up">
            {!capturedPhoto ? (
              <div className="flex-1 rounded-2xl overflow-hidden shadow-lg border-2 border-gray-300 bg-black relative dark:border-gray-700">
                 <CameraModule onCapture={(img) => setCapturedPhoto(img)} onRetake={() => {}} />
              </div>
            ) : (
              <div className="flex flex-col items-center pt-8">
                 <img src={capturedPhoto} alt="Captured" className="w-64 h-64 rounded-full border-4 border-sudan-green shadow-xl mb-6 object-cover dark:border-green-600" />
                 <div className="flex items-center gap-2 text-green-700 bg-green-100 px-4 py-2 rounded-full mb-8 border border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800">
                    <Icons.CheckCircle size={20} />
                    <span className="font-bold text-sm">{t.photoSuccess}</span>
                 </div>
                 <div className="w-full grid grid-cols-2 gap-4">
                    <Button variant="outline" onClick={() => setCapturedPhoto(null)}>{t.retake}</Button>
                    <Button onClick={() => setView(AppView.APPLY_PAYMENT)}>{t.confirm}</Button>
                 </div>
              </div>
            )}
            {!capturedPhoto && (
                <p className="text-center text-xs text-gray-500 mt-4 font-medium dark:text-gray-400">
                  {t.aiNote}
                </p>
            )}
          </div>
        )}

        {view === AppView.APPLY_PAYMENT && (
          <div className="animate-slide-up">
             <Card className="mb-6 border-sudan-gold border-2 dark:border-yellow-600">
               <div className="flex justify-between mb-4">
                 <span className="text-gray-600 font-medium dark:text-gray-400">{t.serviceType}</span>
                 <span className="font-bold text-gray-900 dark:text-white">{formData.serviceType === 'NEW' ? t.newPassport : t.renewPassport}</span>
               </div>
               <div className="flex justify-between mb-4">
                 <span className="text-gray-600 font-medium dark:text-gray-400">{t.govtFees}</span>
                 <span className="font-bold text-gray-900 dark:text-white">120,000 SDG</span>
               </div>
               <div className="flex justify-between mb-4">
                 <span className="text-gray-600 font-medium dark:text-gray-400">{t.serviceFees}</span>
                 <span className="font-bold text-gray-900 dark:text-white">5,000 SDG</span>
               </div>
               <div className="h-px bg-gray-200 my-4 dark:bg-gray-700"></div>
               <div className="flex justify-between text-lg text-sudan-green font-bold dark:text-green-400">
                 <span>{t.total}</span>
                 <span>125,000 SDG</span>
               </div>
             </Card>

             <h4 className="font-bold mb-4 text-gray-800 text-lg dark:text-white">{t.payMethod}</h4>
             <div className="space-y-3 mb-8">
               {['Visa / MasterCard', 'Bankak (بنكك)', 'Fawry'].map(m => (
                 <div key={m} className="border border-gray-200 p-4 rounded-xl flex items-center justify-between hover:border-sudan-green hover:bg-white cursor-pointer bg-gray-50 transition-all shadow-sm dark:bg-gray-800 dark:border-gray-700 dark:hover:border-green-500 dark:hover:bg-gray-700">
                    <div className="flex items-center gap-3">
                      <Icons.CreditCard className="text-sudan-dark dark:text-gray-300" />
                      <span className="font-bold text-gray-800 dark:text-gray-200">{m}</span>
                    </div>
                    <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-600"></div>
                 </div>
               ))}
             </div>
             
             <Button variant="gold" onClick={handlePayment} isLoading={isLoading}>{t.payNow}</Button>
          </div>
        )}
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="h-screen bg-white flex flex-col items-center justify-center p-8 text-center animate-slide-up dark:bg-gray-900">
      <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-6 animate-pulse dark:bg-green-900/50 dark:text-green-400">
        <Icons.CheckCircle size={48} />
      </div>
      <h2 className="text-2xl font-bold text-sudan-green mb-2 dark:text-green-400">{t.successTitle}</h2>
      <p className="text-gray-600 mb-8 font-medium dark:text-gray-400">{t.trackingNum}: <span className="font-mono font-bold text-black text-lg dark:text-white">{lastApp?.trackingId}</span></p>
      <p className="text-gray-500 text-sm mb-8 dark:text-gray-500">{t.successNote}</p>
      <Button onClick={() => setView(AppView.DASHBOARD)}>{t.backHome}</Button>
    </div>
  );

  return (
    <div className={`max-w-md mx-auto h-screen bg-gray-50 shadow-2xl overflow-hidden font-sans relative dark:bg-gray-900 transition-colors`}>
      {view === AppView.SPLASH && renderSplash()}
      {view === AppView.ONBOARDING && renderOnboarding()}
      {view === AppView.LOGIN && renderLogin()}
      {view === AppView.OTP && renderOTP()}
      {view === AppView.DASHBOARD && renderDashboard()}
      {[AppView.APPLY_START, AppView.APPLY_DATA, AppView.APPLY_PHOTO, AppView.APPLY_PAYMENT].includes(view) && renderApplyFlow()}
      {view === AppView.SUCCESS && renderSuccess()}

      {/* Floating Chat Support Button */}
      {![AppView.SPLASH, AppView.ONBOARDING, AppView.LOGIN, AppView.OTP].includes(view) && (
        <>
           <button 
             onClick={() => setIsChatOpen(true)}
             className={`absolute bottom-6 ${isRTL ? 'left-6' : 'right-6'} bg-sudan-gold text-white p-4 rounded-full shadow-lg hover:bg-yellow-600 transition-all z-40 hover:scale-105 flex items-center justify-center dark:bg-yellow-600 dark:hover:bg-yellow-500`}
           >
             <Icons.Chat size={28} />
           </button>

           {isChatOpen && (
             <div className="absolute inset-0 bg-black/60 z-50 flex items-end justify-center sm:items-center p-4 backdrop-blur-sm animate-slide-up dark:bg-black/80">
                <div className="bg-white w-full max-w-sm h-[600px] rounded-2xl flex flex-col overflow-hidden shadow-2xl relative dark:bg-gray-800">
                   {/* Chat Header */}
                   <div className="bg-sudan-dark p-4 flex justify-between items-center text-white shadow-md z-10 dark:bg-gray-900">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-2.5 h-2.5 rounded-full bg-green-500 absolute top-0 right-0 border border-sudan-dark"></div>
                          <Icons.Chat size={20} className="text-gray-300" />
                        </div>
                        <div>
                           <span className="font-bold block text-sm">{t.chatHelper}</span>
                           <span className="text-xs text-gray-400">{t.chatOnline}</span>
                        </div>
                      </div>
                      <button onClick={() => setIsChatOpen(false)} className="text-gray-400 hover:text-white transition-colors bg-white/10 rounded-full p-2 hover:bg-red-500/20 hover:text-red-400">
                        <Icons.Close size={20} />
                      </button>
                   </div>
                   
                   {/* Chat Body */}
                   <div className="flex-1 bg-gray-100 p-4 overflow-y-auto space-y-4 dark:bg-gray-700">
                      <div className={`bg-white p-4 rounded-2xl shadow-sm self-start max-w-[85%] text-sm text-gray-800 border border-gray-200 ${isRTL ? 'rounded-tr-none' : 'rounded-tl-none'} dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600`}>
                        {t.chatWelcome}
                      </div>
                      {messages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                           <div className={`p-3 rounded-2xl text-sm max-w-[85%] shadow-sm ${
                             msg.role === 'user' 
                             ? `bg-sudan-green text-white ${isRTL ? 'rounded-tl-none' : 'rounded-tr-none'} dark:bg-green-700` 
                             : `bg-white text-gray-800 border border-gray-200 ${isRTL ? 'rounded-tr-none' : 'rounded-tl-none'} dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600`
                           }`}>
                             {msg.text}
                           </div>
                        </div>
                      ))}
                      {isTyping && (
                         <div className="flex gap-1 p-2 bg-white rounded-xl w-fit border border-gray-200 dark:bg-gray-800 dark:border-gray-600">
                           <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                           <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                           <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                         </div>
                      )}
                      <div ref={chatEndRef} />
                   </div>

                   {/* Chat Input & Footer */}
                   <div className="bg-white border-t p-3 dark:bg-gray-800 dark:border-gray-700">
                      <form onSubmit={handleChatSubmit} className="flex gap-2 items-center mb-3">
                          <input 
                            value={chatInput}
                            onChange={e => setChatInput(e.target.value)}
                            className="flex-1 bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sudan-green focus:border-transparent transition-all shadow-inner dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
                            placeholder={t.writeQuery}
                          />
                          <button type="submit" className={`bg-sudan-green text-white p-3 rounded-xl hover:bg-emerald-800 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${isRTL ? 'rotate-180' : ''} dark:bg-green-700 dark:hover:bg-green-600`} disabled={!chatInput.trim()}>
                            <Icons.Chat size={20} />
                          </button>
                      </form>
                      <button 
                        onClick={() => setIsChatOpen(false)} 
                        className="w-full py-2 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold hover:bg-gray-200 hover:text-red-500 transition-colors flex items-center justify-center gap-2 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                      >
                         <Icons.Close size={14} />
                         {t.closeChat}
                      </button>
                   </div>
                </div>
             </div>
           )}
        </>
      )}
    </div>
  );
}