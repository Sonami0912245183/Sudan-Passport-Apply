import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || ''; 
// Note: In a real prod environment, never expose keys on client. 
// This is for the demo requirement of using Gemini.

const ai = new GoogleGenAI({ apiKey });

const PRICING_INSTRUCTIONS = `
### 💰 قائمة أسعار الجواز السوداني (تحديث فوري):
يجب عليك الالتزام بهذه الأسعار بدقة عند سؤال المستخدم، وتحديد العملة بناءً على مكان إقامته:

1. **إذا كان التقديم من داخل السودان (المجمعات المحلية):**
   - جواز السفر للكبار (10 سنوات): **150,000 جنيه سوداني (SDG)**.
   - جواز السفر للأطفال: **75,000 جنيه سوداني (SDG)**.
   - جواز الأعمال التجاري: **250,000 جنيه سوداني**.
   - طرق الدفع: تطبيق بنكك (Bankak)، فوري (Fawry)، أو الدفع المباشر.

2. **إذا كان التقديم من المملكة العربية السعودية (الرياض / جدة):**
   - السعر الموحد: **800 ريال سعودي (SAR)**.
   - الدفع: نقداً بالسفارة أو عبر التطبيق الإلكتروني.

3. **إذا كان التقديم من دول الخليج الأخرى (الإمارات، قطر، عمان، إلخ):**
   - الإمارات: **800 درهم إماراتي (AED)**.
   - قطر: **800 ريال قطري (QAR)**.
   - السعر القياسي المقوم بالدولار: **205 دولار أمريكي**.

4. **إذا كان التقديم من أمريكا، أوروبا، أو باقي دول العالم:**
   - السعر الموحد للكبار: **205 دولار أمريكي (USD)** (أو 200 يورو في أوروبا).
   - السعر للأطفال: **105 دولار أمريكي (USD)**.

### ⚠️ قواعد الرد المهمة:
- **سياق الموقع:** إذا سأل المستخدم "كم سعر الجواز؟" فقط، لا تعطِ سعراً عشوائياً. اسأله أولاً: *"هل التقديم من داخل السودان أم من الخارج؟ (حدد الدولة إذا كنت بالخارج)"*.
- **اللغة:** تحدث باللغة العربية الفصحى المبسطة أو اللهجة السودانية المهذبة ("مرحب بيك"، "حبابك").
- **الدقة:** أكد للمستخدم أن الأسعار تشمل الرسوم الإلكترونية ولكن قد تخضع لتحديثات بسيطة من وزارة الداخلية.
`;

export const getGeminiSupportResponse = async (message: string): Promise<string> => {
  if (!apiKey) return "نعتذر، خدمة الذكاء الاصطناعي غير متوفرة حالياً (API Key missing).";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: message,
      config: {
        systemInstruction: `You are the official AI assistant for the Sudan Passport Digital App (Saqr Al-Jediyan). 
        Your goal is to help Sudanese citizens issue/renew passports.
        
        ${PRICING_INSTRUCTIONS}
        
        Be concise, helpful, and formal.`,
      },
    });
    return response.text || "عذراً، لم أتمكن من فهم طلبك.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "واجهنا مشكلة في الاتصال بالخادم. يرجى المحاولة لاحقاً.";
  }
};