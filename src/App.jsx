import React, { useState, useRef, useEffect } from 'react';
import {
  Download, Map as MapIcon, Plus, Trash2, FileUp, FileDown,
  Info, Lock, Layout, Target, Trophy
} from 'lucide-react';
import { generateQuizRaceMap, downloadMapJson, generateCsvTemplate, parseCsv, MAX_QUIZ_COUNT } from './services/mapGenerator';
import { generateTreasureHuntMap } from './services/treasureHuntGenerator';

const THEMES = [
  { id: 'quiz-race', name: '🏃 문제 달리기', description: '퀴즈를 풀며 관문 통과', available: true, maxQuiz: 6 },
  { id: 'treasure-hunt', name: '🗺️ 보물찾기', description: '방사형 맵에서 보물 발견', available: true, maxQuiz: 4 },
  { id: 'escape-room', name: '🚪 방탈출', description: '문제를 풀어 탈출!', available: false, maxQuiz: 6 },
];

const App = () => {
  const [selectedTheme, setSelectedTheme] = useState('quiz-race');
  const [mapName, setMapName] = useState('휘파람 프로도 월드');
  const [quizzes, setQuizzes] = useState([
    { question: '대한민국의 수도는?', answer: '서울' },
    { question: '사과를 영어로 하면?', answer: 'apple' },
    { question: '10 + 20은?', answer: '30' }
  ]);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);
  const lastQuizRef = useRef(null);

  // 문제 추가 시 스크롤 이동
  useEffect(() => {
    if (lastQuizRef.current) {
      lastQuizRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // 첫 번째 입력 필드에 포커스
      const input = lastQuizRef.current.querySelector('input');
      if (input) input.focus();
    }
  }, [quizzes.length]);

  // 현재 테마의 최대 문제 수
  const currentMaxQuiz = THEMES.find(t => t.id === selectedTheme)?.maxQuiz || 6;

  // 문제 추가/삭제/수정
  const addQuiz = () => {
    if (quizzes.length >= currentMaxQuiz) return;
    setQuizzes([...quizzes, { question: '', answer: '' }]);
  };

  const removeQuiz = (index) => {
    if (quizzes.length <= 1) return;
    setQuizzes(quizzes.filter((_, i) => i !== index));
  };

  const updateQuiz = (index, field, value) => {
    const newQuizzes = [...quizzes];
    newQuizzes[index][field] = value;
    setQuizzes(newQuizzes);
  };

  // CSV 파일 읽기
  const handleCsvUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const newQuizzes = parseCsv(event.target.result);
      if (newQuizzes.length > 0) {
        setQuizzes(newQuizzes);
        setError('');
      } else {
        setError('CSV 파일에서 유효한 문제를 찾을 수 없습니다.');
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  // 맵 생성
  const handleGenerateMap = () => {
    const currentTheme = THEMES.find(t => t.id === selectedTheme);
    const maxQuiz = currentTheme?.maxQuiz || 6;
    const validQuizzes = quizzes.filter(q => q.question.trim() && q.answer.trim()).slice(0, maxQuiz);

    if (validQuizzes.length === 0) {
      setError('최소 1개의 퀴즈가 필요합니다.');
      return;
    }

    let mapData;
    let filename;

    if (selectedTheme === 'treasure-hunt') {
      mapData = generateTreasureHuntMap(validQuizzes, mapName);
      filename = `${mapName}_보물찾기_${validQuizzes.length}문항.json`;
    } else {
      mapData = generateQuizRaceMap(validQuizzes, mapName);
      filename = `${mapName}_${validQuizzes.length}문항.json`;
    }

    downloadMapJson(mapData, filename);
  };

  const colPerSpace = Math.floor(50 / (quizzes.length + 1));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* 헤더 */}
        <header className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl shadow-lg shadow-indigo-500/30">
              <MapIcon size={36} />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                퀴즈 맵 <span className="text-indigo-400">생성기</span>
              </h1>
              <p className="text-slate-400 font-medium">
                그라운드 카드용 월드 맵 생성
              </p>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap justify-center">
            <button
              onClick={generateCsvTemplate}
              className="flex items-center gap-2 bg-white/5 text-slate-300 px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/10 transition-all font-bold text-sm"
            >
              <FileDown size={16} /> 템플릿 다운
            </button>
            <button
              onClick={() => fileInputRef.current.click()}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl transition-all font-bold text-sm"
            >
              <FileUp size={16} /> CSV 업로드
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleCsvUpload}
              accept=".csv"
              className="hidden"
            />
          </div>
        </header>

        {/* 에러 메시지 */}
        {error && (
          <div className="mb-6 bg-red-500/20 border border-red-500/50 text-red-300 p-4 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* 테마 선택 */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">테마 선택</h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {THEMES.map(theme => (
              <button
                key={theme.id}
                onClick={() => theme.available && setSelectedTheme(theme.id)}
                className={`flex-shrink-0 px-5 py-3 rounded-xl border transition-all ${selectedTheme === theme.id
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                  : theme.available
                    ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    : 'bg-white/5 border-white/5 text-slate-600 cursor-not-allowed'
                  }`}
              >
                <span className="font-bold text-sm">{theme.name}</span>
                {!theme.available && <span className="text-xs ml-2 opacity-50">(준비중)</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 퀴즈 편집기 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 월드 설정 & 퀴즈 리스트 */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
              <div className="mb-6">
                <label className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-2 block">월드 이름</label>
                <input
                  type="text"
                  value={mapName}
                  onChange={(e) => setMapName(e.target.value)}
                  className="text-2xl font-bold w-full bg-transparent text-white border-b-2 border-white/10 focus:border-indigo-500 outline-none pb-2 transition-all"
                />
              </div>

              {/* 퀴즈 리스트 - 내부 스크롤 제거 */}
              <div className="space-y-4">
                {quizzes.map((quiz, idx) => (
                  <div
                    key={idx}
                    ref={idx === quizzes.length - 1 ? lastQuizRef : null}
                    className="bg-slate-900/50 rounded-xl p-5 border border-white/5 group relative hover:border-indigo-500/30 transition-all"
                  >
                    <button
                      onClick={() => removeQuiz(idx)}
                      className="absolute right-4 top-4 text-slate-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={18} />
                    </button>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm shadow-lg">
                        {idx + 1}
                      </span>
                      <h4 className="font-bold text-slate-300">{idx + 1}번 관문 문제</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">질문</label>
                        <input
                          type="text"
                          value={quiz.question}
                          onChange={(e) => updateQuiz(idx, 'question', e.target.value)}
                          placeholder="질문 내용을 입력하세요"
                          className="w-full bg-slate-800/50 text-white p-3 rounded-lg border border-white/5 focus:border-indigo-400 outline-none text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block flex items-center gap-1">
                          <Lock size={10} /> 정답 (비밀번호)
                        </label>
                        <input
                          type="text"
                          value={quiz.answer}
                          onChange={(e) => updateQuiz(idx, 'answer', e.target.value)}
                          placeholder="정답을 입력하세요"
                          className="w-full bg-slate-800/50 text-indigo-400 p-3 rounded-lg border border-white/5 focus:border-indigo-400 outline-none text-sm font-bold"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={addQuiz}
                disabled={quizzes.length >= currentMaxQuiz}
                className={`mt-6 w-full py-4 border-2 border-dashed rounded-xl transition-all flex items-center justify-center gap-2 font-bold ${quizzes.length >= currentMaxQuiz
                  ? 'border-white/5 text-slate-600 cursor-not-allowed'
                  : 'border-white/10 text-slate-500 hover:text-indigo-400 hover:border-indigo-500/30'
                  }`}
              >
                <Plus size={20} /> 문제 추가하기 ({quizzes.length}/{currentMaxQuiz})
              </button>
            </div>

            {/* 생성 버튼 */}
            <button
              onClick={handleGenerateMap}
              className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white text-xl font-black py-6 rounded-2xl shadow-2xl shadow-indigo-500/20 transition-all flex items-center justify-center gap-4 active:scale-[0.98]"
            >
              <Download size={28} /> {quizzes.length}문항 {selectedTheme === 'treasure-hunt' ? '보물찾기' : '레이스'} 월드 생성
            </button>
          </div>

          {/* 미리보기 패널 */}
          <div className="space-y-6">
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Layout size={18} className="text-indigo-400" /> 구조 미리보기
              </h3>

              {/* 시각적 맵 미리보기 */}
              <div className="mb-6 bg-slate-900/50 rounded-xl p-4 border border-white/5">
                <div className="flex items-center gap-1 overflow-x-auto pb-2">
                  {Array.from({ length: quizzes.length + 1 }, (_, i) => (
                    <React.Fragment key={i}>
                      <div className={`flex-shrink-0 w-10 h-12 rounded-lg flex flex-col items-center justify-center text-[10px] font-bold ${i === 0
                        ? 'bg-slate-600 text-white'
                        : i === quizzes.length
                          ? 'bg-gradient-to-br from-yellow-500 to-orange-500 text-white'
                          : 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white'
                        }`}>
                        {i === 0 ? (
                          <Target size={14} />
                        ) : i === quizzes.length ? (
                          <Trophy size={14} />
                        ) : (
                          <>
                            <Lock size={10} />
                            <span>{i}</span>
                          </>
                        )}
                      </div>
                      {i < quizzes.length && (
                        <div className="w-4 h-0.5 bg-white/20 flex-shrink-0" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                  <p className="text-xs text-slate-500 mb-1">총 공간</p>
                  <p className="text-xl font-bold text-white">{quizzes.length + 1}개</p>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                  <p className="text-xs text-slate-500 mb-1">공간당 너비</p>
                  <p className="text-xl font-bold text-white">{colPerSpace}칸</p>
                </div>
              </div>

              <div className="mt-4 p-4 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                <p className="text-sm font-bold text-indigo-300 mb-2">💡 팁</p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  최대 {MAX_QUIZ_COUNT}문항까지 지원됩니다. 3~6문항이 적당해요!
                </p>
              </div>
            </div>

            {/* CSV 안내 */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
              <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                <Info size={16} className="text-amber-400" /> CSV 파일 형식
              </h4>
              <div className="bg-slate-900/50 p-4 rounded-xl font-mono text-[11px] text-slate-400 leading-relaxed border border-white/5">
                질문,정답<br />
                대한민국의 수도는?,서울<br />
                사과를 영어로 하면?,apple<br />
                10 + 20은?,30
              </div>
              <p className="text-[11px] text-slate-500 mt-3">
                <b>템플릿 다운</b> 버튼으로 형식을 받아 작성하세요.
              </p>
            </div>
          </div>
        </div>

        {/* 푸터 */}
        <footer className="mt-12 text-center text-slate-600 text-sm">
          <p>Made for <span className="text-indigo-400 font-bold">그라운드 카드</span> 🎮</p>
        <div role="navigation" aria-label="앱 운영 및 정책" data-apptteul-footer="" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '0 0.8em', margin: '0.6rem 0 0', color: '#cbd5e1', fontSize: '0.82rem', lineHeight: '1.45' }}>
            <span><a href="https://apptteul.vercel.app/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', textUnderlineOffset: '0.16em', color: 'inherit', display: 'inline-block', padding: '0.3em 0' }}>앱뜰</a>의 교육용 앱</span>
            <a href="https://apptteul.vercel.app/policies/quiz-map/privacy" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', textUnderlineOffset: '0.16em', color: 'inherit', display: 'inline-block', padding: '0.3em 0' }}>개인정보 처리방침</a>
            <a href="https://apptteul.vercel.app/policies/quiz-map/terms" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', textUnderlineOffset: '0.16em', color: 'inherit', display: 'inline-block', padding: '0.3em 0' }}>이용약관</a>
        </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
