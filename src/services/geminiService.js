// Gemini API 서비스
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

export async function generateQuizzes(apiKey, topic, count = 5) {
    const prompt = `다음 주제에 대해 ${count}개의 퀴즈 문제를 생성해주세요.
주제: ${topic}

다음 JSON 형식으로만 응답해주세요 (다른 텍스트 없이):
[
  {"question": "질문1", "answer": "정답1"},
  {"question": "질문2", "answer": "정답2"}
]

규칙:
- 정답은 간결하게 (1-3단어)
- 초등학생도 풀 수 있는 난이도
- 한국어로 작성`;

    try {
        const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 2048,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`API 오류: ${response.status}`);
        }

        const data = await response.json();
        const text = data.candidates[0].content.parts[0].text;

        // JSON 파싱 (백틱으로 감싸진 경우 처리)
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        throw new Error('퀴즈 형식 오류');
    } catch (error) {
        console.error('Gemini API 오류:', error);
        throw error;
    }
}

export function saveApiKey(key) {
    localStorage.setItem('gemini_api_key', key);
}

export function loadApiKey() {
    return localStorage.getItem('gemini_api_key') || '';
}
