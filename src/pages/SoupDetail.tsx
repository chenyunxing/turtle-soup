import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSoup, getDifficultyLabel, getDifficultyColor, getDefaultGradient } from '../hooks/useSoups';
import { ArrowLeft, Eye, EyeOff, Puzzle, Sparkles } from 'lucide-react';

export default function SoupDetail() {
  const { id } = useParams<{ id: string }>();
  const { soup, loading, error } = useSoup(parseInt(id || '0'));
  const [showAnswer, setShowAnswer] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950 flex items-center justify-center">
        <div className="animate-pulse">
          <Puzzle className="w-16 h-16 text-purple-400" />
        </div>
      </div>
    );
  }

  if (error || !soup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Puzzle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-red-400">海龟汤不存在</p>
          <Link 
            to="/" 
            className="mt-4 inline-block px-4 py-2 bg-purple-600 text-white rounded-lg"
          >
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950">
      <header className="bg-black/30 backdrop-blur-md border-b border-purple-500/20">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link 
            to="/" 
            className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>返回列表</span>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="relative rounded-2xl overflow-hidden mb-8">
          {soup.coverImage ? (
            <img
              src={soup.coverImage}
              alt={soup.title}
              className="w-full h-64 md:h-80 object-cover"
            />
          ) : (
            <div className={`w-full h-64 md:h-80 ${getDefaultGradient(soup.type)} flex items-center justify-center`}>
              <Puzzle className="w-24 h-24 text-white/30" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>
          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex gap-3 mb-4">
              <span className={`px-4 py-1.5 rounded-full text-sm font-medium text-white ${getDifficultyColor(soup.difficulty)}`}>
                {getDifficultyLabel(soup.difficulty)}
              </span>
              <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-pink-600 text-white">
                {soup.type}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              {soup.title}
            </h1>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-purple-600/20 rounded-xl">
              <Puzzle className="w-6 h-6 text-purple-400" />
            </div>
            <h2 className="text-xl font-bold text-white">汤面</h2>
          </div>
          <p className="text-lg text-gray-200 leading-relaxed">
            {soup.soupFace}
          </p>
        </div>

        <div className="mt-6">
          <button
            onClick={() => setShowAnswer(!showAnswer)}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-3 shadow-lg shadow-purple-600/25 hover:shadow-purple-500/40"
          >
            {showAnswer ? (
              <>
                <EyeOff className="w-5 h-5" />
                隐藏汤底
              </>
            ) : (
              <>
                <Eye className="w-5 h-5" />
                查看汤底
              </>
            )}
          </button>
        </div>

        {showAnswer && (
          <div className="mt-6 bg-gradient-to-br from-amber-600/10 to-orange-600/10 border border-amber-500/30 rounded-2xl p-6 md:p-8 animate-fadeIn">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-amber-500/20 rounded-xl">
                <Sparkles className="w-6 h-6 text-amber-400" />
              </div>
              <h2 className="text-xl font-bold text-amber-400">汤底</h2>
            </div>
            <p className="text-lg text-gray-200 leading-relaxed">
              {soup.answer}
            </p>
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <Link 
            to="/" 
            className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors flex items-center gap-2"
          >
            <Puzzle className="w-5 h-5" />
            继续挑战其他海龟汤
          </Link>
        </div>
      </main>

      <footer className="bg-black/30 border-t border-white/10 py-8 mt-16">
        <div className="max-w-4xl mx-auto px-4 text-center text-gray-500">
          <p>© 2024 海龟汤 - 挑战你的思维极限</p>
        </div>
      </footer>
    </div>
  );
}
